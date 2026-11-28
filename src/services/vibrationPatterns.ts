import type { AlertThreshold } from '@/domain/types';

export type VibrationKind = AlertThreshold | 'caucusEnd';

/** Android patterns: [wait, vibrate, wait, vibrate, …] in ms. Distinct enough to recognise blind. */
export const VIBRATION_PATTERNS: Record<VibrationKind, number[]> = {
  120: [0, 200],
  60: [0, 200, 150, 200],
  30: [0, 150, 100, 150, 100, 150],
  10: [0, 400],
  0: [0, 800, 200, 800, 200, 800],
  caucusEnd: [0, 300],
};
