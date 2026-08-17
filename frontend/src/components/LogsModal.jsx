import React, { useState, useEffect } from 'react';
import { X, RefreshCw } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export default function LogsModal({ onClose }) {
  const [logs, setLogs] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/logs`);
      const text = await res.text();
      setLogs(text);
    } catch (err) {
      setLogs('Error fetching logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[80vh] flex flex-col shadow-2xl">
        <div className="flex justify-between items-center p-5 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold text-slate-200">Activity Logs</h2>
            <button 
              onClick={fetchLogs} 
              className="text-slate-400 hover:text-slate-200"
              title="Refresh Logs"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-5 flex-1 overflow-y-auto">
          {loading && !logs ? (
            <div className="text-slate-400">Loading logs...</div>
          ) : (
            <pre className="text-xs text-slate-300 whitespace-pre-wrap font-mono bg-slate-950 p-4 rounded-lg border border-slate-800">
              {logs || 'No logs found.'}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
