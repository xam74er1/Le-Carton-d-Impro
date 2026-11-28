import { useColorScheme } from 'react-native';

import { useSettingsStore } from '@/stores/settingsStore';

import { darkPalette, lightPalette, type Palette } from './tokens';

/** Resolves the active palette from the appearance setting (light / dark / system). */
export function useIsDark(): boolean {
  const mode = useSettingsStore((s) => s.settings.appearance);
  const system = useColorScheme();
  return mode === 'dark' || (mode === 'system' && system === 'dark');
}

export function usePalette(): Palette {
  return useIsDark() ? darkPalette : lightPalette;
}
