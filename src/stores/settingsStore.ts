import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { defaultSettings } from '@/domain/seed';
import type { Settings, VibrationSettings } from '@/domain/types';

import { persistOptions } from './persist';

interface SettingsState {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  updateVibrations: (patch: Partial<VibrationSettings>) => void;
  reset: () => void;
}

type PersistedSettings = Pick<SettingsState, 'settings'>;

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      update: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      updateVibrations: (patch) =>
        set((s) => ({ settings: { ...s.settings, vibrations: { ...s.settings.vibrations, ...patch } } })),
      reset: () => set({ settings: defaultSettings }),
    }),
    persistOptions<SettingsState, PersistedSettings>(
      'settings',
      (s) => ({ settings: s.settings }),
      // Deep-merge so settings added in later versions get their defaults.
      (persisted, current) => {
        const saved = (persisted as Partial<PersistedSettings> | undefined)?.settings;
        if (!saved) return current;
        return {
          ...current,
          settings: {
            ...defaultSettings,
            ...saved,
            vibrations: { ...defaultSettings.vibrations, ...saved.vibrations },
            foulPenalty: { ...defaultSettings.foulPenalty, ...saved.foulPenalty },
          },
        };
      },
    ),
  ),
);

export const useSettings = () => useSettingsStore((s) => s.settings);
