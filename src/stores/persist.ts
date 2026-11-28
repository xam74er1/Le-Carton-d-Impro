import { createJSONStorage, type PersistOptions } from 'zustand/middleware';

import { kvStorage } from '@/services/storage';

export const SCHEMA_VERSION = 1;

interface VersionOptions<S, P> {
  version: number;
  /** Transforms data saved by an older version (`fromVersion`) into the current shape. */
  migrate: (persisted: unknown, fromVersion: number) => P;
  merge?: PersistOptions<S, P>['merge'];
}

/** Common persist options: JSON in MMKV/localStorage, versioned for migrations. */
export function persistOptions<S, P>(
  name: string,
  partialize: (state: S) => P,
  options?: PersistOptions<S, P>['merge'] | VersionOptions<S, P>,
): PersistOptions<S, P> {
  const versioned = typeof options === 'object' ? options : undefined;
  const merge = typeof options === 'function' ? options : versioned?.merge;
  return {
    name,
    version: versioned?.version ?? SCHEMA_VERSION,
    storage: createJSONStorage(() => kvStorage),
    partialize,
    migrate: versioned ? versioned.migrate : (persisted) => persisted as P,
    ...(merge ? { merge } : {}),
  };
}
