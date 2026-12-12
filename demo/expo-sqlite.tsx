import React, { createContext, useContext, useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { getDemoDb, DemoDb } from './db';

export type SQLiteDatabase = DemoDb;
const Ctx = createContext<DemoDb | null>(null);

export function SQLiteProvider({ onInit, children }: { databaseName?: string; onInit?: (db: DemoDb) => Promise<void>; children: React.ReactNode }) {
  const [db, setDb] = useState<DemoDb | null>(null);
  useEffect(() => {
    (async () => {
      const d = await getDemoDb();
      await onInit?.(d);
      setDb(d);
    })();
  }, []);
  if (!db) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0D0F14', justifyContent: 'center' }}>
        <ActivityIndicator color="#2AFFD6" />
      </View>
    );
  }
  return <Ctx.Provider value={db}>{children}</Ctx.Provider>;
}

export function useSQLiteContext() {
  const db = useContext(Ctx);
  if (!db) throw new Error('useSQLiteContext outside SQLiteProvider');
  return db;
}
