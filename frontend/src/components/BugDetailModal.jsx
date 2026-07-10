import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function BugDetailModal({ bug, onClose, onUpdate }) {
  const [status, setStatus] = useState(bug.status);
  const [priority, setPriority] = useState(bug.priority);
  const [timeMetrics, setTimeMetrics] = useState({});

  useEffect(() => {
    // Calculate time spent in each status
    const metrics = {};
    const statuses = ['Open', 'In Progress', 'Closed'];
    const now = Date.now();
    
    // Sort timestamps by time
    const entries = Object.entries(bug.statusTimestamps || {}).sort((a, b) => a[1] - b[1]);
    
    for (let i = 0; i < entries.length; i++) {
      const currentStatus = entries[i][0];
      const startTime = entries[i][1];
      const endTime = i + 1 < entries.length ? entries[i+1][1] : now;
      
      const durationSeconds = Math.floor((endTime - startTime) / 1000);
      metrics[currentStatus] = (metrics[currentStatus] || 0) + durationSeconds;
    }
    
    setTimeMetrics(metrics);
  }, [bug]);

  const handleSave = () => {
    if (status !== bug.status || priority !== bug.priority) {
      onUpdate(bug.id, { status, priority });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="flex justify-between items-center p-5 border-b border-slate-800">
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
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Status</label>
              <select 
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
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
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option value="CRITICAL" disabled>CRITICAL</option>
              </select>
            </div>
          </div>
          
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
            <h4 className="text-sm font-medium text-slate-300 mb-3">Time Metrics</h4>
            <div className="space-y-2 text-sm text-slate-400">
              {['Open', 'In Progress', 'Closed'].map(st => (
                <div key={st} className="flex justify-between">
                  <span>Time in {st}:</span>
                  <span className="text-slate-200">{timeMetrics[st] || 0} seconds</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-8 flex justify-end gap-3">
            <button 
              onClick={onClose}
              className="px-5 py-2.5 text-slate-400 hover:text-slate-200 font-medium transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
