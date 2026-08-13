import React from 'react';
import { NavLink } from 'react-router-dom';
import { mainNavItems } from '../../config/navigation.js';

export function BottomNav() {
  const bottomItems = mainNavItems.filter((item) => item.showInBottomNav);

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[var(--bg-card)] border-t border-[var(--border-color)] flex items-center justify-around z-50 px-2 shadow-md font-normal">
      {bottomItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.id}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 flex-1 h-full text-[11px] font-normal transition-colors duration-150 no-underline ${
                isActive ? 'text-[var(--brand-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`
            }
          >
            <Icon size={20} />
            <span className="whitespace-nowrap font-normal">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
