import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './useAppDispatch';
import { fetchAll } from '../store/factorySlice';

export function useAutoRefresh() {
  const dispatch = useAppDispatch();
  const interval = useAppSelector(s => s.settings.autoRefreshInterval);

  useEffect(() => {
    if (!interval || interval <= 0) return;
    const id = setInterval(() => dispatch(fetchAll() as any), interval * 1000);
    return () => clearInterval(id);
  }, [dispatch, interval]);
}
