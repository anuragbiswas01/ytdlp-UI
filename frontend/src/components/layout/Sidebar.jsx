import React from 'react';
import { NavLink } from 'react-router-dom';
import { mainNavItems } from '../../config/navigation.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Video, Sun, Moon, LogOut, User as UserIcon } from 'lucide-react';

export function Sidebar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className="hidden md:flex flex-col w-60 h-screen fixed top-0 left-0 bg-[var(--bg-card)] border-r border-[var(--border-color)] z-40 font-normal">
      <div className="p-5 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <Video size={24} className="text-[var(--brand-primary)]" />
          <span className="font-normal text-lg tracking-tight text-[var(--text-primary)]">
            YT-DLP UI
          </span>
        </div>
      </div>

      <nav className="flex-1 p-3 flex flex-col gap-1">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-normal transition-colors duration-150 ${
                  isActive
                    ? 'bg-[var(--brand-primary)] text-[var(--text-inverse)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[var(--border-color)] flex flex-col gap-3">
        <button
          onClick={toggleTheme}
          title="Toggle Theme"
          className="flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-normal cursor-pointer hover:bg-[var(--bg-surface-hover)]"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        {user && (
          <div className="flex items-center gap-2.5 p-2 bg-[var(--bg-surface)] rounded-lg border border-[var(--border-color)] font-normal">
            <div className="w-8 h-8 rounded-full bg-[var(--brand-secondary)] text-[var(--brand-secondary-text)] flex items-center justify-center font-normal">
              <UserIcon size={16} />
            </div>
            <div className="flex-1 overflow-hidden flex flex-col">
              <span className="text-xs font-normal text-[var(--text-primary)] truncate">
                {user.username}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] capitalize font-normal">
                {user.role}
              </span>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-1 text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer rounded transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
