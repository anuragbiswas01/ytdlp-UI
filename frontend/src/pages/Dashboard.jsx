import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/common/Button.jsx';
import { Input } from '../components/common/Input.jsx';
import { Card } from '../components/common/Card.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { 
  Link2, 
  Download, 
  Search, 
  Film, 
  Music, 
  Clock, 
  Sparkles,
  List
} from 'lucide-react';

export function Dashboard() {
  const [url, setUrl] = useState('');
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [videoInfo, setVideoInfo] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState('best');
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { apiFetch } = useAuth();
  const navigate = useNavigate();

  const handleFetchInfo = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setError('');
    setSuccessMsg('');
    setLoadingInfo(true);
    setVideoInfo(null);

    try {
      const res = await apiFetch('/downloads/info', {
        method: 'POST',
        body: JSON.stringify({ url: url.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch video details');
      
      setVideoInfo(data);
      if (data.availableFormats && data.availableFormats.length > 0) {
        setSelectedFormat(data.availableFormats[0].formatId);
      }
    } catch (err) {
      setError(err.message || 'Error fetching video information');
    } finally {
      setLoadingInfo(false);
    }
  };

  const handleStartDownload = async (customFmt) => {
    if (!url.trim()) return;

    const fmtToUse = customFmt || selectedFormat;
    setSelectedFormat(fmtToUse);
    setError('');
    setSuccessMsg('');
    setDownloading(true);

    try {
      const res = await apiFetch('/downloads/start', {
        method: 'POST',
        body: JSON.stringify({
          url: url.trim(),
          title: videoInfo ? videoInfo.title : 'Video Download',
          thumbnail: videoInfo ? videoInfo.thumbnail : '',
          format: fmtToUse
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start download');

      setSuccessMsg(`Download started (${fmtToUse})! Redirecting to queue...`);
      setTimeout(() => {
        navigate('/downloads');
      }, 1000);
    } catch (err) {
      setError(err.message || 'Failed to queue download');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 font-normal">
      {/* Hero Banner */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 flex flex-col gap-3 shadow-xs font-normal">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--brand-secondary)] text-[var(--brand-secondary-text)] rounded-full text-xs font-normal w-fit">
          <Sparkles size={14} /> Solid Engine Ready
        </div>
        <h2 className="text-2xl font-normal text-[var(--text-primary)]">Paste & Download Media</h2>
        <p className="text-sm font-normal text-[var(--text-secondary)]">Download video or audio from YouTube and 1000+ supported sites.</p>

        <form onSubmit={handleFetchInfo} className="flex flex-col sm:flex-row gap-3 mt-2">
          <Input
            icon={Link2}
            placeholder="Paste YouTube or video URL here..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
          />
          <Button 
            type="submit" 
            variant="primary" 
            size="md" 
            disabled={loadingInfo || !url.trim()}
            icon={Search}
          >
            {loadingInfo ? 'Fetching...' : 'Inspect Link'}
          </Button>
        </form>

        {error && <div className="p-3 rounded-lg text-xs font-normal bg-[var(--status-danger-bg)] text-[var(--status-danger)]">{error}</div>}
        {successMsg && <div className="p-3 rounded-lg text-xs font-normal bg-[var(--status-success-bg)] text-[var(--status-success)]">{successMsg}</div>}
      </div>

      {/* Video Inspector Card */}
      {videoInfo && (
        <Card title="Video Details & Formats">
          <div className="flex flex-col sm:flex-row gap-4 font-normal">
            {videoInfo.thumbnail && (
              <div className="relative w-full sm:w-56 sm:h-36 sm:flex-shrink-0 rounded-lg overflow-hidden bg-[var(--bg-surface)]">
                <img src={videoInfo.thumbnail} alt={videoInfo.title} className="w-full h-full object-cover block" />
                {videoInfo.duration && (
                  <span className="absolute bottom-2.5 right-2.5 bg-black/85 text-white px-2 py-1 rounded text-[11px] font-normal flex items-center gap-1">
                    <Clock size={12} /> {videoInfo.duration}
                  </span>
                )}
              </div>
            )}

            <div className="flex-1 flex flex-col gap-3.5">
              <h3 className="text-base font-normal text-[var(--text-primary)] leading-tight">{videoInfo.title}</h3>
              <p className="text-xs text-[var(--text-muted)] font-normal">By {videoInfo.uploader}</p>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-normal text-[var(--text-secondary)]">Select Download Quality / Format:</label>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {videoInfo.availableFormats && videoInfo.availableFormats.length > 0 ? (
                    videoInfo.availableFormats.map((fmt) => (
                      <button
                        key={fmt.formatId}
                        type="button"
                        onClick={() => handleStartDownload(fmt.formatId)}
                        disabled={downloading}
                        className={`flex flex-col gap-1 p-2.5 rounded-lg border-1.5 transition-all text-left cursor-pointer font-normal ${
                          selectedFormat === fmt.formatId
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-secondary)] text-[var(--brand-secondary-text)]'
                            : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--brand-primary)] hover:bg-[var(--bg-surface-hover)]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-normal text-xs">
                          {fmt.resolution.includes('Audio') || fmt.ext === 'mp3' ? <Music size={16} /> : <Film size={16} />}
                          <span>{fmt.resolution}</span>
                        </div>
                        <span className="text-[11px] opacity-80 font-normal">{fmt.filesize}</span>
                      </button>
                    ))
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setSelectedFormat('best')}
                        className={`flex items-center gap-2 p-2.5 rounded-lg border-1.5 font-normal text-xs transition-all cursor-pointer ${
                          selectedFormat === 'best'
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-secondary)] text-[var(--brand-secondary-text)]'
                            : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        <Film size={16} />
                        <span>Best Video (Auto)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedFormat('audio-mp3')}
                        className={`flex items-center gap-2 p-2.5 rounded-lg border-1.5 font-normal text-xs transition-all cursor-pointer ${
                          selectedFormat === 'audio-mp3'
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-secondary)] text-[var(--brand-secondary-text)]'
                            : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        <Music size={16} />
                        <span>Audio Only (MP3)</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  icon={Download}
                  disabled={downloading}
                  onClick={handleStartDownload}
                  fullWidth
                >
                  {downloading ? 'Adding to Queue...' : 'Start Download'}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Quick Queue Overview */}
      <Card title="Quick Queue Overview">
        <div className="flex items-center justify-between font-normal">
          <div className="flex flex-col">
            <span className="text-xs text-[var(--text-muted)] font-normal">Active Downloads</span>
            <span className="text-sm font-normal text-[var(--text-primary)]">Queue Ready</span>
          </div>
          <Button 
            variant="secondary" 
            icon={List} 
            onClick={() => navigate('/downloads')}
          >
            View Queue
          </Button>
        </div>
      </Card>
    </div>
  );
}
