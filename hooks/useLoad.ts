import { useCallback, useRef, useState, type DependencyList } from 'react';
import { useFocusEffect } from 'expo-router';

/**
 * Loads a screen's data every time it comes into view. Keeps the last good data
 * while reloading, and reports failure so the screen can offer a retry.
 */
export function useLoad<T>(loader: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(async () => {
    const run = ++latest.current;
    try {
      const next = await loader();
      if (run !== latest.current) return; // a newer load, or the screen has gone
      setData(next);
      setFailed(false);
    } catch (e) {
      if (run !== latest.current) return;
      console.warn('Loading failed', e);
      setFailed(true);
    }
  }, deps);

  useFocusEffect(useCallback(() => {
    reload();
    return () => { latest.current++; };
  }, [reload]));

  return { data, failed, reload };
}
