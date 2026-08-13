import React from 'react';

export function Badge({ children, status = 'default', size = 'md' }) {
  const statusMap = {
    queued: 'bg-[var(--status-warning-bg)] text-[var(--status-warning)]',
    downloading: 'bg-[var(--status-info-bg)] text-[var(--status-info)]',
    completed: 'bg-[var(--status-success-bg)] text-[var(--status-success)]',
    failed: 'bg-[var(--status-danger-bg)] text-[var(--status-danger)]',
    cancelled: 'bg-[var(--bg-surface-hover)] text-[var(--text-muted)]',
    default: 'bg-[var(--brand-secondary)] text-[var(--brand-secondary-text)]'
  };

  const statusLabels = {
    queued: 'Queued',
    downloading: 'Downloading',
    completed: 'Completed',
    failed: 'Failed',
    cancelled: 'Cancelled'
  };

  const currentClass = statusMap[status] || statusMap.default;
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center font-normal rounded-full capitalize whitespace-nowrap ${currentClass} ${sizeClass}`}>
      {children || statusLabels[status] || status}
    </span>
  );
}
