import React, { useState, useEffect } from 'react';
import { X, Send } from 'lucide-react';

export default function BugDetailModal({ bug, onClose, onUpdate, onComment, users = [], currentUser }) {
  const [status, setStatus] = useState(bug.status);
  const [priority, setPriority] = useState(bug.priority);
  const [description, setDescription] = useState(bug.description || '');
  const [assignee, setAssignee] = useState(bug.assignee || '');
  const [commentText, setCommentText] = useState('');
  const [timeMetrics, setTimeMetrics] = useState({});

  const canEdit = currentUser && currentUser.role !== 'Viewer';
  const canComment = !!currentUser;

  useEffect(() => {
    // Calculate time spent in each status
    const metrics = {};
    const now = Date.now();

    // Sort timestamps by time
    const entries = Object.entries(bug.statusTimestamps || {}).sort((a, b) => a[1] - b[1]);

    for (let i = 0; i < entries.length; i++) {
      const currentStatus = entries[i][0];
      const startTime = entries[i][1];
      const endTime = i + 1 < entries.length ? entries[i + 1][1] : now;

      const durationSeconds = Math.floor((endTime - startTime) / 1000);
      metrics[currentStatus] = (metrics[currentStatus] || 0) + durationSeconds;
    }

    setTimeMetrics(metrics);
  }, [bug]);

  const handleSave = () => {
    if (!canEdit) return onClose();
    const updates = {};
    if (status !== bug.status) updates.status = status;
    if (priority !== bug.priority) updates.priority = priority;
    if (description !== (bug.description || '')) updates.description = description;
    if (assignee !== (bug.assignee || '')) updates.assignee = assignee || null;
    if (Object.keys(updates).length > 0) onUpdate(bug.id, updates);
    onClose();
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    onComment(bug.id, commentText.trim());
    setCommentText('');
  };

  const assigneeName = (id) => users.find((u) => u.id === id)?.name || 'Unassigned';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center p-5 border-b border-slate-800 sticky top-0 bg-slate-900">
          <h2 className="text-xl font-semibold text-slate-200">Bug Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="mb-6">
            <h3 className="text-lg font-medium text-slate-200 mb-2">{bug.title}</h3>
            <p className="text-xs text-slate-500">ID: {bug.id}</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Description</label>
            {canEdit ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                placeholder="No description"
              />
            ) : (
              <p className="text-sm text-slate-300 bg-slate-950 border border-slate-800 rounded-lg p-3 whitespace-pre-wrap">
                {bug.description || <span className="text-slate-500">No description</span>}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={!canEdit}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-60"
              >
                <option>Open</option>
                <option>In Progress</option>
                <option>Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                disabled={!canEdit}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-60"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option value="CRITICAL" disabled>CRITICAL</option>
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Assignee</label>
            {canEdit ? (
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-slate-300 bg-slate-950 border border-slate-800 rounded-lg p-3">
                {assigneeName(bug.assignee)}
              </p>
            )}
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 mb-6">
            <h4 className="text-sm font-medium text-slate-300 mb-3">Time Metrics</h4>
            <div className="space-y-2 text-sm text-slate-400">
              {['Open', 'In Progress', 'Closed'].map((st) => (
                <div key={st} className="flex justify-between">
                  <span>Time in {st}:</span>
                  <span className="text-slate-200">{timeMetrics[st] || 0} seconds</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 mb-6">
            <h4 className="text-sm font-medium text-slate-300 mb-3">Activity History</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {(bug.history || []).length === 0 && (
                <p className="text-sm text-slate-500">No activity yet.</p>
              )}
              {[...(bug.history || [])].reverse().map((h) => (
                <div key={h.id} className="text-xs text-slate-400 border-l-2 border-slate-800 pl-2">
                  <span className="text-slate-300 font-medium">{h.actor}</span>{' '}
                  <span className="text-slate-500">{h.action.replace(/_/g, ' ').toLowerCase()}</span>
                  {h.details && <span className="text-slate-500"> — {h.details}</span>}
                  <div className="text-slate-600">{new Date(h.timestamp).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
            <h4 className="text-sm font-medium text-slate-300 mb-3">Comments</h4>
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1 mb-3">
              {(bug.comments || []).length === 0 && (
                <p className="text-sm text-slate-500">No comments yet.</p>
              )}
              {(bug.comments || []).map((c) => (
                <div key={c.id} className="text-sm">
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-200 font-medium">{c.author}</span>
                    <span className="text-xs text-slate-600">{new Date(c.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-400">{c.text}</p>
                </div>
              ))}
            </div>
            {canComment && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  placeholder="Add a comment..."
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleAddComment}
                  disabled={!commentText.trim()}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-slate-400 hover:text-slate-200 font-medium transition-colors"
            >
              {canEdit ? 'Cancel' : 'Close'}
            </button>
            {canEdit && (
              <button
                onClick={handleSave}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors"
              >
                Save Changes
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
