import React from 'react';

export function Card({ children, title, subtitle, action, className = '', style = {} }) {
  return (
    <div
      style={style}
      className={`bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-5 shadow-xs font-normal ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="flex items-center justify-between mb-4 gap-3">
          <div>
            {title && (
              <h3 className="text-base font-normal text-[var(--text-primary)]">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs font-normal text-[var(--text-secondary)] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
