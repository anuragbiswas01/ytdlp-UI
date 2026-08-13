import React from 'react';

export function Input({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  icon: Icon,
  required = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5 w-full font-normal">
      {label && (
        <label className="text-xs font-normal text-[var(--text-secondary)]">
          {label} {required && <span className="text-[var(--status-danger)]">*</span>}
        </label>
      )}
      <div className="relative flex items-center w-full">
        {Icon && (
          <div className="absolute left-3 text-[var(--text-muted)] flex items-center justify-center pointer-events-none">
            <Icon size={18} />
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`w-full ${Icon ? 'pl-10 pr-3.5' : 'px-3.5'} py-2.5 bg-[var(--bg-surface)] color-[var(--text-primary)] text-sm rounded-lg border outline-none font-normal transition-colors duration-150 ${
            error ? 'border-[var(--status-danger)]' : 'border-[var(--border-color)] focus:border-[var(--border-focus)]'
          } ${className}`}
          {...props}
        />
      </div>
      {error && (
        <span className="text-xs text-[var(--status-danger)] font-normal">
          {error}
        </span>
      )}
    </div>
  );
}
