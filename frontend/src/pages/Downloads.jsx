import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/common/Button.jsx';
import { Card } from '../components/common/Card.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { ProgressBar } from '../components/common/ProgressBar.jsx';
import { 
  XCircle, 
  Trash2, 
  RefreshCw, 
  Film, 
  AlertCircle,
  FileDown
} from 'lucide-react';

export function Downloads() {
  const [downloads, setDownloads] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const { apiFetch, token } = useAuth();

  const fetchDownloads = async () => {
    try {
      const res = await apiFetch(`/downloads?filter=${filter}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load downloads');
      setDownloads(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDownloads();
  }, [filter]);

  useEffect(() => {
    if (!token) return;

    const eventSource = new EventSource(`http://localhost:5050/api/downloads/stream?token=${token}`);

    eventSource.onmessage = (event) => {
      try {
        const update = JSON.parse(event.data);
        setDownloads((prevDownloads) =>
          prevDownloads.map((item) => {
            if (item.id === update.id) {
              return {
                ...item,
                status: update.status || item.status,
                progress: update.progress !== undefined ? update.progress : item.progress,
                speed: update.speed || item.speed,
                eta: update.eta || item.eta,
                file_size: update.fileSize || item.file_size
              };
            }
            return item;
          })
        );
      } catch (err) {
        console.error('SSE JSON parse error:', err);
      }
    };

    return () => {
      eventSource.close();
    };
  }, [token]);

  const handleCancel = async (id) => {
    try {
      await apiFetch(`/downloads/${id}/cancel`, { method: 'POST' });
      fetchDownloads();
    } catch (err) {
      alert('Failed to cancel download');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this download record and file?')) return;
    try {
      await apiFetch(`/downloads/${id}`, { method: 'DELETE' });
      setDownloads((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      alert('Failed to delete download');
    }
  };

  const handleDownloadFile = (id) => {
    window.open(`http://localhost:5050/api/downloads/${id}/file?token=${token}`, '_blank');
  };

  return (
    <div className="flex flex-col gap-4 font-normal">
      {/* Header controls & filter tabs */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-1.5 bg-[var(--bg-surface)] p-1 rounded-lg border border-[var(--border-color)]">
          <button
            className={`px-3 py-1.5 rounded text-xs font-normal cursor-pointer transition-colors ${
              filter === 'all' ? 'bg-[var(--brand-primary)] text-[var(--text-inverse)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            onClick={() => setFilter('all')}
          >
            All Downloads
          </button>
          <button
            className={`px-3 py-1.5 rounded text-xs font-normal cursor-pointer transition-colors ${
              filter === 'active' ? 'bg-[var(--brand-primary)] text-[var(--text-inverse)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            onClick={() => setFilter('active')}
          >
            Active Queue
          </button>
          <button
            className={`px-3 py-1.5 rounded text-xs font-normal cursor-pointer transition-colors ${
              filter === 'completed' ? 'bg-[var(--brand-primary)] text-[var(--text-inverse)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>

        <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchDownloads}>
          Refresh
        </Button>
      </div>

      {loading ? (
        <Card className="text-center py-10">
          <p className="text-sm text-[var(--text-secondary)] font-normal">Loading downloads list...</p>
        </Card>
      ) : downloads.length === 0 ? (
        <Card className="text-center py-12 flex flex-col items-center gap-2.5 font-normal">
          <Film size={36} className="text-[var(--text-muted)]" />
          <h3 className="text-base font-normal text-[var(--text-primary)]">No Downloads Found</h3>
          <p className="text-xs text-[var(--text-secondary)] font-normal">Paste a video link on the dashboard to start downloading.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3 font-normal">
          {downloads.map((item) => (
            <Card key={item.id} className="p-4">
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center font-normal">
                {item.thumbnail ? (
                  <img src={item.thumbnail} alt={item.title} className="w-full sm:w-36 h-28 sm:h-20 object-cover rounded-lg bg-[var(--bg-surface)] sm:flex-shrink-0" />
                ) : (
                  <div className="w-full sm:w-36 h-24 sm:h-20 rounded-lg bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-muted)] sm:flex-shrink-0">
                    <Film size={24} />
                  </div>
                )}

                <div className="flex-1 flex flex-col gap-2 font-normal">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-normal text-[var(--text-primary)] leading-tight">{item.title}</h4>
                    <Badge status={item.status} />
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs font-normal">
                    <span className="bg-[var(--bg-surface)] px-2 py-0.5 rounded border border-[var(--border-color)] text-[var(--text-secondary)] font-normal">
                      Format: {item.format}
                    </span>
                    {item.file_size && item.file_size !== '0 B' && (
                      <span className="bg-[var(--bg-surface)] px-2 py-0.5 rounded border border-[var(--border-color)] text-[var(--text-secondary)] font-normal">
                        Size: {item.file_size}
                      </span>
                    )}
                    {item.status === 'downloading' && (
                      <>
                        <span className="bg-[var(--bg-surface)] px-2 py-0.5 rounded border border-[var(--border-color)] text-[var(--text-secondary)] font-normal">
                          Speed: {item.speed}
                        </span>
                        <span className="bg-[var(--bg-surface)] px-2 py-0.5 rounded border border-[var(--border-color)] text-[var(--text-secondary)] font-normal">
                          ETA: {item.eta}
                        </span>
                      </>
                    )}
                  </div>

                  {(item.status === 'downloading' || item.status === 'queued') && (
                    <div className="mt-1">
                      <ProgressBar progress={item.progress} status={item.status} />
                    </div>
                  )}

                  {item.error && (
                    <div className="text-xs text-[var(--status-danger)] flex items-center gap-1 font-normal">
                      <AlertCircle size={14} /> {item.error}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 justify-end sm:flex-col pt-3 sm:pt-0 border-t sm:border-t-0 border-[var(--border-color)]">
                  {item.status === 'completed' && (
                    <Button
                      variant="primary"
                      size="sm"
                      icon={FileDown}
                      onClick={() => handleDownloadFile(item.id)}
                    >
                      Save File
                    </Button>
                  )}

                  {item.status === 'downloading' && (
                    <Button
                      variant="danger"
                      size="sm"
                      icon={XCircle}
                      onClick={() => handleCancel(item.id)}
                    >
                      Cancel
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    onClick={() => handleDelete(item.id)}
                    title="Delete record"
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
