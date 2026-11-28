import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

const mmkv = createMMKV({ id: 'carton-impro' });

/** Synchronous key/value storage used by zustand `persist` (MMKV on native). */
export const kvStorage: StateStorage = {
  getItem: (key) => mmkv.getString(key) ?? null,
  setItem: (key, value) => mmkv.set(key, value),
  removeItem: (key) => {
    mmkv.remove(key);
  },
};

export function clearAllStorage(): void {
  mmkv.clearAll();
}
