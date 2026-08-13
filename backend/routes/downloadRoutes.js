import express from 'express';
import fs from 'fs';
import path from 'path';
import { runQuery, getQuery, allQuery } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';
import { getVideoInfo, startDownload, cancelDownload, downloadEvents } from '../services/downloadManager.js';

const router = express.Router();

// Get info about a video URL
router.post('/info', authenticateToken, async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    const info = await getVideoInfo(url);
    res.json(info);
  } catch (err) {
    console.error('Info error:', err.message);
    return res.status(500).json({ error: err.message || 'Failed to fetch video information from target URL' });
  }
});

// Start/queue a new download
router.post('/start', authenticateToken, async (req, res) => {
  const { url, title, thumbnail, format } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    const result = await runQuery(`
      INSERT INTO downloads (user_id, url, title, thumbnail, format, status)
      VALUES (?, ?, ?, ?, ?, 'queued')
    `, [
      req.user.id,
      url,
      title || 'Video Download',
      thumbnail || '',
      format || 'best'
    ]);

    const downloadId = result.lastInsertRowid;

    setTimeout(() => {
      startDownload(downloadId);
    }, 100);

    const download = await getQuery('SELECT * FROM downloads WHERE id = ?', [downloadId]);
    res.status(201).json(download);
  } catch (err) {
    console.error('Start download error:', err);
    res.status(500).json({ error: 'Failed to queue download' });
  }
});

// Get user downloads list
router.get('/', authenticateToken, async (req, res) => {
  const { filter } = req.query;

  try {
    let query = 'SELECT * FROM downloads WHERE user_id = ?';
    const params = [req.user.id];

    if (filter === 'active') {
      query += ' AND status IN ("queued", "downloading")';
    } else if (filter === 'completed') {
      query += ' AND status = "completed"';
    }

    query += ' ORDER BY created_at DESC';

    const downloads = await allQuery(query, params);
    res.json(downloads);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch downloads' });
  }
});

// SSE stream for real-time progress updates
router.get('/stream', authenticateToken, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const onUpdate = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  downloadEvents.on('update', onUpdate);

  req.on('close', () => {
    downloadEvents.removeListener('update', onUpdate);
  });
});

// Stream/download file to client
router.get('/:id/file', authenticateToken, async (req, res) => {
  try {
    const download = await getQuery('SELECT * FROM downloads WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!download) {
      return res.status(404).json({ error: 'Download record not found' });
    }

    if (download.status !== 'completed') {
      return res.status(400).json({ error: 'File is not ready for download' });
    }

    if (!download.file_path || !fs.existsSync(download.file_path)) {
      return res.status(404).json({ error: 'File file path missing or removed from server disk' });
    }

    const filename = path.basename(download.file_path);
    res.download(download.file_path, filename);
  } catch (err) {
    res.status(500).json({ error: 'Error downloading file' });
  }
});

// Cancel active download
router.post('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const download = await getQuery('SELECT * FROM downloads WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!download) {
      return res.status(404).json({ error: 'Download not found' });
    }

    await cancelDownload(req.params.id);
    res.json({ message: 'Download cancelled successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel download' });
  }
});

// Delete download record & file
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const download = await getQuery('SELECT * FROM downloads WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!download) {
      return res.status(404).json({ error: 'Download record not found' });
    }

    if (download.file_path && fs.existsSync(download.file_path)) {
      try {
        fs.unlinkSync(download.file_path);
      } catch (err) {
        console.error('File cleanup error:', err);
      }
    }

    await runQuery('DELETE FROM downloads WHERE id = ?', [req.params.id]);
    res.json({ message: 'Download deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete download' });
  }
});

export default router;
