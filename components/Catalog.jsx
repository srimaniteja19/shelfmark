'use client';
// Gives client components the course catalogue the server loaded from the database.
import { createContext, useContext, useMemo } from 'react';
import { makeCatalog } from '@/lib/catalog';

const Ctx = createContext(makeCatalog({}));
export function CatalogProvider({ data, children }) {
  const cat = useMemo(() => makeCatalog(data), [data]);
  return <Ctx.Provider value={cat}>{children}</Ctx.Provider>;
}
export const useCatalog = () => useContext(Ctx);
