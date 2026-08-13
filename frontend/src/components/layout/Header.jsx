import React from 'react';
import { useLocation } from 'react-router-dom';
import { mainNavItems } from '../../config/navigation.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Video, Sun, Moon, User } from 'lucide-react';

export function Header() {
  const location = useLocation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const currentItem = mainNavItems.find((item) => item.path === location.pathname);
  const pageTitle = currentItem ? currentItem.label : 'YT-DLP Downloader';

  return (
    <header className="h-15 sticky top-0 bg-[var(--bg-card)] border-b border-[var(--border-color)] flex items-center justify-between px-5 z-30 font-normal">
      <div className="flex md:hidden items-center gap-2.5">
        <Video size={20} className="text-[var(--brand-primary)]" />
        <span className="font-normal text-base text-[var(--text-primary)]">{pageTitle}</span>
      </div>

      <div className="hidden md:block">
        <h1 className="text-lg font-normal tracking-tight text-[var(--text-primary)]">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          title="Toggle Theme"
          className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] text-[var(--text-primary)] flex items-center justify-center cursor-pointer hover:bg-[var(--bg-surface-hover)]"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {user && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--brand-secondary)] text-[var(--brand-secondary-text)] rounded-full text-xs font-normal">
            <User size={14} />
            <span>{user.username}</span>
          </div>
        )}
      </div>
    </header>
  );
}
