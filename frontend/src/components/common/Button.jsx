import React from 'react';

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false, 
  icon: Icon,
  disabled = false,
  onClick,
  type = 'button',
  className = '' 
}) {
  const baseClasses = "inline-flex items-center justify-center gap-2 font-normal rounded-lg transition-all duration-150 border-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60";
  
  const widthClass = fullWidth ? "w-full" : "w-auto";

  const variantClasses = {
    primary: "bg-[var(--brand-primary)] text-[var(--text-inverse)] hover:bg-[var(--brand-primary-hover)]",
    secondary: "bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-[var(--brand-primary)]",
    danger: "bg-[var(--status-danger)] text-white hover:opacity-90",
    outline: "bg-transparent text-[var(--text-primary)] border border-[var(--border-color)] hover:bg-[var(--bg-surface-hover)]",
    ghost: "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
  };

  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4.5 py-2.5 text-sm",
    lg: "px-6 py-3.5 text-base"
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseClasses} ${widthClass} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {Icon && <Icon size={size === 'sm' ? 16 : size === 'lg' ? 20 : 18} />}
      {children}
    </button>
  );
}
