import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

import { useSettingsStore } from '@/stores/settingsStore';

const TAG = 'match-flow';

/** Keeps the screen on during the match flow (card, caucus, play) when the setting allows it. */
export function useMatchKeepAwake(active = true): void {
  const enabled = useSettingsStore((s) => s.settings.keepScreenOn);
  useEffect(() => {
    if (!enabled || !active) return;
    activateKeepAwakeAsync(TAG).catch(() => undefined);
    return () => {
      deactivateKeepAwake(TAG).catch(() => undefined);
    };
  }, [enabled, active]);
}
