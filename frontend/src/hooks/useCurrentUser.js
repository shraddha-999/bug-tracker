import { useState, useEffect, useCallback } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const USERS_URL = `${API_BASE}/users`;
const STORAGE_KEY = 'bug-tracker-current-user';

export function useCurrentUser() {
  const [users, setUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(
    () => localStorage.getItem(STORAGE_KEY) || 'u1'
  );

  useEffect(() => {
    fetch(USERS_URL)
      .then((res) => res.json())
      .then(setUsers)
      .catch(() => setUsers([]));
  }, []);

  const switchUser = useCallback((id) => {
    setCurrentUserId(id);
    localStorage.setItem(STORAGE_KEY, id);
  }, []);

  const currentUser = users.find((u) => u.id === currentUserId) || null;

  return { users, currentUser, currentUserId, switchUser };
}
