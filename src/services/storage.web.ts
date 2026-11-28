import type { StateStorage } from 'zustand/middleware';

const PREFIX = 'carton-impro:';

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

/** Web fallback: localStorage (may be unavailable in private windows). */
export const kvStorage: StateStorage = {
  getItem: (key) => safeStorage()?.getItem(PREFIX + key) ?? null,
  setItem: (key, value) => {
    try {
      safeStorage()?.setItem(PREFIX + key, value);
    } catch {
      // Quota exceeded or storage blocked: the app keeps working in memory.
    }
  },
  removeItem: (key) => safeStorage()?.removeItem(PREFIX + key),
};

export function clearAllStorage(): void {
  const storage = safeStorage();
  if (!storage) return;
  Object.keys(storage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => storage.removeItem(k));
}
