import { spawn, exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { runQuery, getQuery } from '../database.js';
import { EventEmitter } from 'events';
import { logMessage } from './logService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const downloadsDir = path.join(__dirname, '../downloads');

export const downloadEvents = new EventEmitter();

// Helper to check if yt-dlp is installed
export function checkYtdlpInstalled() {
  return new Promise((resolve) => {
    exec('yt-dlp --version', (error) => {
      resolve(!error);
    });
  });
}

function parseInfoJson(jsonString) {
  const info = JSON.parse(jsonString);
  const formats = [];
  const seenResolutions = new Set();

  if (info.formats && Array.isArray(info.formats)) {
    const videoFormats = info.formats
      .filter(f => f.height && f.height > 0)
      .sort((a, b) => b.height - a.height);

    videoFormats.forEach(f => {
      const resTag = `${f.height}p`;
      if (!seenResolutions.has(resTag)) {
        seenResolutions.add(resTag);
        const sz = f.filesize ? `${(f.filesize / (1024 * 1024)).toFixed(1)} MB` : (f.filesize_approx ? `~${(f.filesize_approx / (1024 * 1024)).toFixed(1)} MB` : 'Auto Size');
        formats.push({
          formatId: resTag,
          resolution: `${f.height}p HD`,
          ext: f.ext || 'mp4',
          filesize: sz,
          type: 'video'
        });
      }
    });
  }

  // Ensure default quality options exist if formats array was sparse
  const defaultPresets = ['1080p', '720p', '480p', '360p'];
  defaultPresets.forEach(preset => {
    if (!seenResolutions.has(preset)) {
      formats.push({
        formatId: preset,
        resolution: `${preset} (Auto)`,
        ext: 'mp4',
        filesize: 'Auto Size',
        type: 'video'
      });
    }
  });

  // Add Audio Formats
  formats.push({
    formatId: 'audio-mp3',
    resolution: 'Audio MP3',
    ext: 'mp3',
    filesize: info.duration ? `~${(info.duration * 0.015).toFixed(1)} MB` : 'Audio',
    type: 'audio'
  });

  formats.push({
    formatId: 'audio-m4a',
    resolution: 'Audio M4A',
    ext: 'm4a',
    filesize: info.duration ? `~${(info.duration * 0.012).toFixed(1)} MB` : 'Audio',
    type: 'audio'
  });

  return {
    title: info.title || 'Untitled Video',
    thumbnail: info.thumbnail || '',
    duration: info.duration_string || `${Math.floor((info.duration || 0) / 60)}:${(info.duration || 0) % 60}`,
    uploader: info.uploader || 'Unknown Creator',
    availableFormats: formats,
    raw: {
      id: info.id,
      webpage_url: info.webpage_url
    }
  };
}

// Fetch video info/metadata with multi-client fallback execution
export function getVideoInfo(url) {
  return new Promise((resolve, reject) => {
    const cookiesPath = path.join(__dirname, '../cookies.txt');
    const cookieArg = fs.existsSync(cookiesPath) ? `--cookies "${cookiesPath}"` : '';

    // Phase 1: Try iOS/Android client impersonation (bypasses age/sign-in restrictions)
    const cmd1 = `yt-dlp -j --no-warnings --extractor-args "youtube:player_client=ios,android,web" ${cookieArg} "${url}"`;

    exec(cmd1, { maxBuffer: 10 * 1024 * 1024 }, (error1, stdout1, stderr1) => {
      if (!error1 && stdout1) {
        try {
          return resolve(parseInfoJson(stdout1));
        } catch (err) {}
      }

      // Phase 2: Try TV HTML5 client
      const cmd2 = `yt-dlp -j --no-warnings --extractor-args "youtube:player_client=tvhtml5,android" ${cookieArg} "${url}"`;
      exec(cmd2, { maxBuffer: 10 * 1024 * 1024 }, (error2, stdout2, stderr2) => {
        if (!error2 && stdout2) {
          try {
            return resolve(parseInfoJson(stdout2));
          } catch (err) {}
        }
        
        // Phase 3: Clean standard attempt
        const cmd3 = `yt-dlp -j --no-warnings ${cookieArg} "${url}"`;
        exec(cmd3, { maxBuffer: 10 * 1024 * 1024 }, (error3, stdout3, stderr3) => {
          if (!error3 && stdout3) {
            try {
              return resolve(parseInfoJson(stdout3));
            } catch (err) {}
          }

          const finalError = (stderr1 || stderr2 || stderr3 || error1?.message || error2?.message || 'Failed to fetch video information').trim();
          reject(new Error(finalError));
        });
      });
    });
  });
}

// Active spawned process instances
const activeProcesses = new Map();

export async function startDownload(downloadId) {
  const download = await getQuery('SELECT * FROM downloads WHERE id = ?', [downloadId]);
  if (!download) return;

  const settings = (await getQuery('SELECT * FROM user_settings WHERE user_id = ?', [download.user_id])) || {};

  const isAudioOnly = download.format.startsWith('audio');
  
  let outputTemplate;
  if (settings.encrypt_filename) {
    outputTemplate = path.join(downloadsDir, `file_${Date.now()}_${downloadId}.%(ext)s`);
  } else {
    outputTemplate = path.join(downloadsDir, `%(title)s_${downloadId}.%(ext)s`);
  }

  const cookiesPath = path.join(__dirname, '../cookies.txt');

  const args = [
    '--newline',
    '--no-playlist',
    '--extractor-args', 'youtube:player_client=ios,android,tvhtml5,web',
    '-o', outputTemplate,
  ];

  if (fs.existsSync(cookiesPath)) {
    args.push('--cookies', cookiesPath);
  }

  if (isAudioOnly) {
    args.push('-x', '--audio-format', download.format.replace('audio-', '') || 'mp3');
  } else if (download.format === '1080p') {
    args.push('-f', 'bestvideo[height<=1080]+bestaudio/best[height<=1080]/best');
  } else if (download.format === '720p') {
    args.push('-f', 'bestvideo[height<=720]+bestaudio/best[height<=720]/best');
  } else if (download.format === '480p') {
    args.push('-f', 'bestvideo[height<=480]+bestaudio/best[height<=480]/best');
  } else if (download.format === '360p') {
    args.push('-f', 'bestvideo[height<=360]+bestaudio/best[height<=360]/best');
  } else if (download.format && download.format !== 'best') {
    args.push('-f', `${download.format}+bestaudio/${download.format}/best`);
  } else {
    args.push('-f', 'bestvideo+bestaudio/best');
  }

  args.push(download.url);

  await runQuery('UPDATE downloads SET status = ? WHERE id = ?', ['downloading', downloadId]);
  downloadEvents.emit('update', { id: downloadId, status: 'downloading', progress: 0 });

  let stderrBuffer = '';

  const child = spawn('yt-dlp', args);
  activeProcesses.set(downloadId, child);

  child.stdout.on('data', async (chunk) => {
    const text = chunk.toString();
    logMessage('YTDLP', text.trim(), `ID:${downloadId}`);
    
    const percentMatch = text.match(/\[download\]\s+([\d\.]+)%/);
    const speedMatch = text.match(/at\s+([\d\.]+\s*\w+\/s)/);
    const etaMatch = text.match(/ETA\s+([\d:]+)/);

    if (percentMatch) {
      const progress = parseFloat(percentMatch[1]);
      const speed = speedMatch ? speedMatch[1] : download.speed;
      const eta = etaMatch ? etaMatch[1] : download.eta;

      await runQuery(`
        UPDATE downloads 
        SET progress = ?, speed = ?, eta = ? 
        WHERE id = ?
      `, [progress, speed, eta, downloadId]);

      downloadEvents.emit('update', {
        id: downloadId,
        status: 'downloading',
        progress,
        speed,
        eta
      });
    }
  });

  child.stderr.on('data', (chunk) => {
    const text = chunk.toString();
    stderrBuffer += text;
    console.error(`yt-dlp stderr [${downloadId}]:`, text.trim());
    logMessage('ERROR', text.trim(), `ID:${downloadId}`);
  });

  child.on('close', async (code) => {
    activeProcesses.delete(downloadId);

    if (code === 0) {
      const files = fs.readdirSync(downloadsDir);
      const matchingFile = files.find(f => f.includes(`_${downloadId}.`));
      
      let filePath = '';
      let fileSize = '0 B';

      if (matchingFile) {
        filePath = path.join(downloadsDir, matchingFile);
        const stats = fs.statSync(filePath);
        fileSize = `${(stats.size / (1024 * 1024)).toFixed(2)} MB`;

        if (settings.mask_extension) {
          const maskedPath = filePath + '.dat';
          fs.renameSync(filePath, maskedPath);
          filePath = maskedPath;
        }
      }

      await runQuery(`
        UPDATE downloads 
        SET status = 'completed', progress = 100, speed = 'Done', eta = '00:00',
            file_path = ?, file_size = ?, completed_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [filePath, fileSize, downloadId]);

      downloadEvents.emit('update', {
        id: downloadId,
        status: 'completed',
        progress: 100,
        filePath,
        fileSize
      });
    } else {
      const finalError = stderrBuffer.trim() || `Process exited with code ${code}`;

      await runQuery(`
        UPDATE downloads 
        SET status = 'failed', error = ? 
        WHERE id = ?
      `, [finalError, downloadId]);

      downloadEvents.emit('update', {
        id: downloadId,
        status: 'failed',
        error: finalError
      });
    }
  });

  child.on('error', async (err) => {
    activeProcesses.delete(downloadId);

    let errorText = err.message;
    if (err.code === 'ENOENT') {
      errorText = 'yt-dlp executable not found on host system. Please install yt-dlp on your server.';
    }

    await runQuery('UPDATE downloads SET status = ?, error = ? WHERE id = ?', ['failed', errorText, downloadId]);
    downloadEvents.emit('update', { id: downloadId, status: 'failed', error: errorText });
  });
}

export async function cancelDownload(downloadId) {
  const child = activeProcesses.get(downloadId);
  if (child) {
    child.kill('SIGTERM');
    activeProcesses.delete(downloadId);
  }
  await runQuery('UPDATE downloads SET status = ? WHERE id = ?', ['cancelled', downloadId]);
  downloadEvents.emit('update', { id: downloadId, status: 'cancelled' });
}
