import { useState, useEffect, useCallback } from 'react';

const API_URL = 'http://localhost:3001/bugs';

export function useBugs() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBugs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Failed to fetch bugs');
      const data = await res.json();
      setBugs(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBugs();
    const intervalId = setInterval(fetchBugs, 5000); // Poll every 5s for escalated bugs
    return () => clearInterval(intervalId);
  }, [fetchBugs]);

  const addBug = async (bug) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bug),
      });
      if (!res.ok) throw new Error('Failed to create bug');
      const newBug = await res.json();
      setBugs((prev) => [...prev, newBug]);
    } catch (err) {
      setError(err.message);
    }
  };

  const updateBug = async (id, updates) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update bug');
      const updatedBug = await res.json();
      setBugs((prev) => prev.map((b) => (b.id === id ? updatedBug : b)));
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteBug = async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete bug');
      setBugs((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return { bugs, loading, error, addBug, updateBug, deleteBug, refresh: fetchBugs };
}
