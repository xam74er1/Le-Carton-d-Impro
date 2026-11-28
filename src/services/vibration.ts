import * as Haptics from 'expo-haptics';
import { Platform, Vibration } from 'react-native';

import { VIBRATION_PATTERNS, type VibrationKind } from './vibrationPatterns';

export type { VibrationKind };

/** Vibrates for an alert. Never plays any sound. */
export function vibrate(kind: VibrationKind): void {
  const pattern = VIBRATION_PATTERNS[kind];
  if (Platform.OS === 'android') {
    Vibration.vibrate(pattern);
  } else {
    // iOS ignores custom patterns: fall back to a single vibration.
    Vibration.vibrate();
  }
}

/** Light tactile feedback for buttons (fouls, steppers). */
export function tapFeedback(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
}
