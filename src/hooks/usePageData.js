import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export function usePageData(loader, deps = []) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      setData(await loader(user));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, ...deps]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    window.addEventListener('taskflow:tasks-changed', load);
    return () => window.removeEventListener('taskflow:tasks-changed', load);
  }, [load]);

  return { data, loading, error, reload: load };
}
