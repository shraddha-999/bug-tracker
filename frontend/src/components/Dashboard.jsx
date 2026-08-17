import React, { useState } from 'react';
import { useBugs } from '../hooks/useBugs';
import { useCurrentUser } from '../hooks/useCurrentUser';
import BugForm from './BugForm';
import BugDetailModal from './BugDetailModal';
import LogsModal from './LogsModal';
import UserSwitcher from './UserSwitcher';
import { Bug, Trash2, AlertCircle, RefreshCw, FileText, UserRound } from 'lucide-react';

const COLUMNS = ['Open', 'In Progress', 'Closed'];

export default function Dashboard() {
  const { users, currentUser, currentUserId, switchUser } = useCurrentUser();
  const { bugs, loading, error, addBug, updateBug, deleteBug, addComment, refresh } = useBugs(currentUserId);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLogsOpen, setIsLogsOpen] = useState(false);
  const [selectedBug, setSelectedBug] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [dragOverStatus, setDragOverStatus] = useState(null);

  const canCreate = currentUser && currentUser.role !== 'Viewer';
  const canDelete = currentUser && currentUser.role === 'Admin';
  const canDrag = currentUser && currentUser.role !== 'Viewer';

  const filteredBugs = priorityFilter === 'All'
    ? bugs
    : bugs.filter(bug => bug.priority === priorityFilter);

  const assigneeInitials = (id) => {
    const u = users.find((u) => u.id === id);
    if (!u) return null;
    return u.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  };

  const handleDrop = (status, e) => {
    setDragOverStatus(null);
    const bugId = e.dataTransfer.getData('text/plain');
    if (!bugId) return;
    const bug = bugs.find((b) => b.id === bugId);
    if (bug && bug.status !== status) {
      updateBug(bugId, { status });
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <header className="flex flex-wrap justify-between items-center gap-4 mb-10 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/10 rounded-xl">
            <Bug className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            Agentic Bug Tracker
          </h1>
        </div>
        <div className="flex gap-4 items-center flex-wrap">
          <UserSwitcher users={users} currentUserId={currentUserId} onSwitch={switchUser} />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-2 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>
          <button
            onClick={() => setIsLogsOpen(true)}
            className="p-2 text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-2"
            title="View Logs"
          >
            <FileText className="w-5 h-5" />
          </button>
          <button
            onClick={refresh}
            className="p-2 text-slate-400 hover:text-slate-200 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsFormOpen(true)}
            disabled={!canCreate}
            title={canCreate ? undefined : 'Viewers cannot create bugs'}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
          >
            New Bug
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {COLUMNS.map((status) => (
          <div
            key={status}
            onDragOver={(e) => { e.preventDefault(); setDragOverStatus(status); }}
            onDragLeave={() => setDragOverStatus((s) => (s === status ? null : s))}
            onDrop={(e) => { e.preventDefault(); handleDrop(status, e); }}
            className={`bg-slate-800/50 rounded-xl p-5 border transition-colors ${
              dragOverStatus === status ? 'border-indigo-500' : 'border-slate-700/50'
            }`}
          >
            <h2 className="text-lg font-semibold mb-4 text-slate-300 flex items-center justify-between">
              {status}
              <span className="text-xs py-1 px-2.5 bg-slate-700 rounded-full text-slate-400">
                {bugs.filter(b => b.status === status).length}
              </span>
            </h2>
            <div className="flex flex-col gap-3">
              {filteredBugs.filter(b => b.status === status).map(bug => (
                <div
                  key={bug.id}
                  draggable={canDrag}
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', bug.id); e.dataTransfer.effectAllowed = 'move'; }}
                  onClick={() => setSelectedBug(bug)}
                  className={`bg-slate-800 p-4 rounded-lg border cursor-pointer transition-colors group relative overflow-hidden ${
                    bug.priority === 'CRITICAL' ? 'border-red-500 animate-pulse' : 'border-slate-700 hover:border-slate-500'
                  } ${canDrag ? 'active:cursor-grabbing' : ''}`}
                >
                  {bug.priority === 'CRITICAL' && (
                    <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                  )}
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <h3 className={`font-medium leading-snug ${bug.priority === 'CRITICAL' ? 'text-red-400' : 'text-slate-200'}`}>
                      {bug.title}
                    </h3>
                    {canDelete && (
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteBug(bug.id); }}
                        className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {bug.description && (
                    <p className="text-xs text-slate-500 mb-3 line-clamp-2">{bug.description}</p>
                  )}
                  <div className="flex justify-between items-center mt-4">
                    <span className={`text-xs px-2.5 py-1 rounded border ${
                      bug.priority === 'CRITICAL' ? 'bg-red-900/40 border-red-500 text-red-400 font-bold' :
                      bug.priority === 'High' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
                      bug.priority === 'Medium' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                      'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    }`}>
                      {bug.priority}
                    </span>
                    <div className="flex items-center gap-2">
                      {bug.assignee ? (
                        <span
                          title={users.find((u) => u.id === bug.assignee)?.name}
                          className="w-6 h-6 flex items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-semibold"
                        >
                          {assigneeInitials(bug.assignee)}
                        </span>
                      ) : (
                        <UserRound className="w-4 h-4 text-slate-600" title="Unassigned" />
                      )}
                      <span className="text-xs text-slate-500">
                        {new Date(bug.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {filteredBugs.filter(b => b.status === status).length === 0 && (
                <div className="text-center p-6 text-slate-500 text-sm border border-dashed border-slate-700 rounded-lg">
                  No bugs
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {isFormOpen && (
        <BugForm onClose={() => setIsFormOpen(false)} onSubmit={addBug} users={users} />
      )}

      {isLogsOpen && (
        <LogsModal onClose={() => setIsLogsOpen(false)} />
      )}

      {selectedBug && (
        <BugDetailModal
          bug={bugs.find((b) => b.id === selectedBug.id) || selectedBug}
          onClose={() => setSelectedBug(null)}
          onUpdate={updateBug}
          onComment={addComment}
          users={users}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}
