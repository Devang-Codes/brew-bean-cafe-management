import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Loads a path and exposes loading, error and a reload function.
export function useFetch(path, realm) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setData(await api.get(path, realm)); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [path, realm]);
  useEffect(() => { load(); }, [load]);
  return { data, setData, error, loading, reload: load };
}
