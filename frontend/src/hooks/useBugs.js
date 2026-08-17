import { useState, useEffect, useCallback } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const API_URL = `${API_BASE}/bugs`;

export function useBugs(userId) {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const authHeaders = useCallback(
    () => ({ 'Content-Type': 'application/json', 'x-user-id': userId || '' }),
    [userId]
  );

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

  const handleResponse = async (res, fallbackMessage) => {
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || fallbackMessage);
    }
  };

  const addBug = async (bug) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(bug),
      });
      await handleResponse(res, 'Failed to create bug');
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
        headers: authHeaders(),
        body: JSON.stringify(updates),
      });
      await handleResponse(res, 'Failed to update bug');
      const updatedBug = await res.json();
      setBugs((prev) => prev.map((b) => (b.id === id ? updatedBug : b)));
      return updatedBug;
    } catch (err) {
      setError(err.message);
      return null;
    }
  };

  const deleteBug = async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      await handleResponse(res, 'Failed to delete bug');
      setBugs((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const addComment = async (id, text) => {
    try {
      const res = await fetch(`${API_URL}/${id}/comments`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ text }),
      });
      await handleResponse(res, 'Failed to add comment');
      await fetchBugs();
    } catch (err) {
      setError(err.message);
    }
  };

  return { bugs, loading, error, addBug, updateBug, deleteBug, addComment, refresh: fetchBugs };
}
