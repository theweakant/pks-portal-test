import { useEffect, useState } from 'react';
import { api } from './api';

export function useApi<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true;
    setError('');
    api<T>(path).then((d) => alive && setData(d)).catch((e: Error) => alive && setError(e.message));
    return () => { alive = false; };
  }, [path, n]);
  return { data, error, reload: () => setN((x) => x + 1) };
}
