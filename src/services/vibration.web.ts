import { VIBRATION_PATTERNS, type VibrationKind } from './vibrationPatterns';

export type { VibrationKind };

/** Browser fallback: navigator.vibrate when supported (mobile Chrome), otherwise a console trace. */
export function vibrate(kind: VibrationKind): void {
  const pattern = VIBRATION_PATTERNS[kind].slice(1);
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(pattern);
  } else if (__DEV__) {
    console.info(`[vibration] ${String(kind)}`, pattern);
  }
}

export function tapFeedback(): void {
  // No haptics on desktop browsers.
}
