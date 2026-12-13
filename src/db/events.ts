import { useCallback, useEffect, useState } from 'react';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';

// Petit bus d'événements : chaque écriture relance les requêtes affichées.
const listeners = new Set<() => void>();

export function notifyChange() {
  listeners.forEach((l) => l());
}

/** Exécute une lecture et la relance après chaque modification de la base. */
export function useQuery<T>(fn: (db: SQLiteDatabase) => Promise<T>, deps: unknown[]): {
  data: T | undefined;
  reload: () => void;
} {
  const db = useSQLiteContext();
  const [data, setData] = useState<T>();
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    listeners.add(reload);
    return () => {
      listeners.delete(reload);
    };
  }, [reload]);

  useEffect(() => {
    let alive = true;
    fn(db).then(
      (v) => alive && setData(v),
      (e) => console.error(e),
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, tick, ...deps]);

  return { data, reload };
}
