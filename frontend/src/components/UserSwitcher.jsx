import React from 'react';
import { UserCircle2 } from 'lucide-react';

const ROLE_STYLES = {
  Admin: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  Developer: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  Viewer: 'bg-slate-700/40 text-slate-400 border-slate-600/40',
};

export default function UserSwitcher({ users, currentUserId, onSwitch }) {
  const current = users.find((u) => u.id === currentUserId);

  return (
    <div className="flex items-center gap-2">
      <UserCircle2 className="w-5 h-5 text-slate-400" />
      <select
        value={currentUserId}
        onChange={(e) => onSwitch(e.target.value)}
        className="px-3 py-2 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm"
        title="Switch mock-logged-in user (demonstrates RBAC)"
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} ({u.role})
          </option>
        ))}
      </select>
      {current && (
        <span className={`text-xs px-2 py-1 rounded border ${ROLE_STYLES[current.role] || ''}`}>
          {current.role}
        </span>
      )}
    </div>
  );
}
