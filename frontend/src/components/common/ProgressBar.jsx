import React from 'react';

export function ProgressBar({ progress = 0, status = 'downloading', showLabel = true }) {
  const safeProgress = Math.min(100, Math.max(0, progress || 0));

  const statusColors = {
    downloading: 'bg-[var(--brand-primary)]',
    completed: 'bg-[var(--status-success)]',
    failed: 'bg-[var(--status-danger)]',
    cancelled: 'bg-[var(--text-muted)]'
  };

  const barColor = statusColors[status] || 'bg-[var(--brand-primary)]';

  return (
    <div className="w-full flex flex-col gap-1 font-normal">
      {showLabel && (
        <div className="flex justify-between text-xs font-normal text-[var(--text-secondary)]">
          <span>{status === 'completed' ? 'Done' : status === 'failed' ? 'Error' : 'Progress'}</span>
          <span>{safeProgress.toFixed(1)}%</span>
        </div>
      )}
      <div className="w-full h-2 bg-[var(--bg-surface-hover)] rounded-full overflow-hidden">
        <div
          style={{ width: `${safeProgress}%` }}
          className={`h-full rounded-full transition-all duration-300 ease-out ${barColor}`}
        />
      </div>
    </div>
  );
}
