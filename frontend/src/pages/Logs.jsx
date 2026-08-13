import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Card } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { Terminal, Trash2, Pause, Play, Copy, Check } from 'lucide-react';

export function Logs() {
  const [logs, setLogs] = useState([]);
  const [filterLevel, setFilterLevel] = useState('ALL');
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);

  const { token } = useAuth();
  const terminalEndRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const eventSource = new EventSource(`http://localhost:5050/api/logs/stream?token=${token}`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'history') {
          setLogs(data.logs || []);
        } else if (data.type === 'log') {
          setLogs((prev) => [...prev.slice(-150), data.log]);
        }
      } catch (err) {
        console.error('Log SSE parse error:', err);
      }
    };

    return () => {
      eventSource.close();
    };
  }, [token]);

  useEffect(() => {
    if (autoScroll && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const handleClear = () => {
    setLogs([]);
  };

  const handleCopy = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.level}] [${l.source}]: ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredLogs = filterLevel === 'ALL'
    ? logs
    : logs.filter((l) => l.level === filterLevel);

  return (
    <div className="flex flex-col gap-4 font-normal">
      {/* Control Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap font-normal">
        <div className="flex gap-1.5 bg-[var(--bg-surface)] p-1 rounded-lg border border-[var(--border-color)]">
          {['ALL', 'YTDLP', 'INFO', 'ERROR'].map((lvl) => (
            <button
              key={lvl}
              className={`px-3 py-1.5 rounded text-xs font-normal cursor-pointer transition-colors ${
                filterLevel === lvl ? 'bg-[var(--brand-primary)] text-[var(--text-inverse)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              onClick={() => setFilterLevel(lvl)}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={autoScroll ? Pause : Play}
            onClick={() => setAutoScroll(!autoScroll)}
          >
            {autoScroll ? 'Pause Scroll' : 'Auto Scroll'}
          </Button>

          <Button variant="outline" size="sm" icon={copied ? Check : Copy} onClick={handleCopy}>
            {copied ? 'Copied' : 'Copy'}
          </Button>

          <Button variant="ghost" size="sm" icon={Trash2} onClick={handleClear} title="Clear Terminal" />
        </div>
      </div>

      {/* Live Terminal Output Box */}
      <Card title="Live Backend Output Console" subtitle="Real-time stream of server logs and yt-dlp execution">
        <div className="bg-[var(--bg-main)] border border-[var(--border-color)] rounded-xl p-4 font-mono text-xs overflow-x-auto min-h-[360px] max-h-[500px] overflow-y-auto flex flex-col gap-1.5">
          {filteredLogs.length === 0 ? (
            <div className="text-[var(--text-muted)] text-center py-10">
              No backend logs recorded yet. Start a download to see live output stream.
            </div>
          ) : (
            filteredLogs.map((entry) => {
              const levelColors = {
                YTDLP: 'text-[var(--brand-primary)]',
                INFO: 'text-[var(--status-info)]',
                ERROR: 'text-[var(--status-danger)]',
                WARN: 'text-[var(--status-warning)]'
              };

              return (
                <div key={entry.id} className="flex items-start gap-2.5 leading-relaxed font-normal">
                  <span className="text-[var(--text-muted)] shrink-0 font-normal">[{entry.timestamp}]</span>
                  <span className={`shrink-0 font-normal ${levelColors[entry.level] || 'text-[var(--text-secondary)]'}`}>
                    [{entry.level}]
                  </span>
                  <span className="text-[var(--text-muted)] shrink-0 font-normal">[{entry.source}]</span>
                  <span className="text-[var(--text-primary)] break-all font-normal">{entry.message}</span>
                </div>
              );
            })
          )}
          <div ref={terminalEndRef} />
        </div>
      </Card>
    </div>
  );
}
