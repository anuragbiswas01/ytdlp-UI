import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar.jsx';
import { BottomNav } from './BottomNav.jsx';
import { Header } from './Header.jsx';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <Sidebar />
      <div className="flex flex-col min-h-screen md:ml-60 transition-all duration-200">
        <Header />
        <main className="flex-1 p-5 pb-24 md:p-6 md:pb-10 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
