import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { Card } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { User, Shield, LogOut, Key } from 'lucide-react';

export function Account() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="flex flex-col gap-5 font-normal">
      <Card title="User Access Profile" subtitle="Manage your logged-in session and privileges">
        <div className="flex items-center gap-4 pb-5 border-b border-[var(--border-color)] font-normal">
          <div className="w-16 h-16 rounded-full bg-[var(--brand-secondary)] text-[var(--brand-secondary-text)] flex items-center justify-center font-normal">
            <User size={36} />
          </div>
          <div className="flex flex-col gap-1 font-normal">
            <div className="flex items-center gap-2.5 font-normal">
              <h3 className="text-lg font-normal text-[var(--text-primary)]">{user.username}</h3>
              <Badge status="default">{user.role}</Badge>
            </div>
            <p className="text-xs text-[var(--text-muted)] font-normal">User ID: #{user.id}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5 font-normal">
          <div className="flex items-center gap-3 p-3.5 bg-[var(--bg-surface)] rounded-lg border border-[var(--border-color)] font-normal">
            <div className="text-[var(--brand-primary)]">
              <Shield size={18} />
            </div>
            <div>
              <span className="block text-[11px] text-[var(--text-muted)] uppercase font-normal">Role Access Level</span>
              <span className="text-sm font-normal text-[var(--text-primary)]">{user.role === 'admin' ? 'Administrator (Full)' : 'Standard User'}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 bg-[var(--bg-surface)] rounded-lg border border-[var(--border-color)] font-normal">
            <div className="text-[var(--brand-primary)]">
              <Key size={18} />
            </div>
            <div>
              <span className="block text-[11px] text-[var(--text-muted)] uppercase font-normal">Authentication Token</span>
              <span className="text-sm font-normal text-[var(--text-primary)]">Active (JWT Secured)</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-color)] flex justify-end font-normal">
          <Button variant="danger" icon={LogOut} onClick={logout}>
            Sign Out of Account
          </Button>
        </div>
      </Card>
    </div>
  );
}
