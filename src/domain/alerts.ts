import { remainingMs } from './timer';
import type { AlertThreshold, TimerState, VibrationSettings } from './types';

export const ALL_THRESHOLDS: AlertThreshold[] = [120, 60, 30, 10, 0];

/** Thresholds enabled by the user for phase (caucus excluded) timers. */
export function enabledThresholds(settings: VibrationSettings): AlertThreshold[] {
  if (!settings.enabled) return [];
  const list: AlertThreshold[] = [];
  if (settings.at120) list.push(120);
  if (settings.at60) list.push(60);
  if (settings.at30) list.push(30);
  if (settings.at10) list.push(10);
  if (settings.atEnd) list.push(0);
  return list;
}

/**
 * A threshold only applies when it is strictly below the total duration:
 * a 1 min theme never vibrates "2 min" or "1 min" at start. The end (0) always applies.
 */
export function eligibleThresholds(timer: TimerState, thresholds: readonly AlertThreshold[]): AlertThreshold[] {
  return thresholds.filter((t) => t === 0 || t < timer.durationSec);
}

export interface AlertCheck {
  /** Threshold to vibrate for now, or null. */
  fire: AlertThreshold | null;
  /** Updated list of fired thresholds (unchanged reference when nothing fired). */
  firedAlerts: number[];
}

/**
 * Returns the alert to fire for the current time. When several thresholds were
 * crossed at once (e.g. resuming from background), only the most recent one fires,
 * and all of them are marked as fired.
 */
export function checkAlerts(
  timer: TimerState,
  now: number,
  thresholds: readonly AlertThreshold[],
): AlertCheck {
  if (timer.status !== 'running') return { fire: null, firedAlerts: timer.firedAlerts };
  const remaining = remainingMs(timer, now);
  const crossed = eligibleThresholds(timer, thresholds).filter(
    (t) => remaining <= t * 1000 && !timer.firedAlerts.includes(t),
  );
  if (crossed.length === 0) return { fire: null, firedAlerts: timer.firedAlerts };
  const fire = Math.min(...crossed) as AlertThreshold;
  return { fire, firedAlerts: [...timer.firedAlerts, ...crossed] };
}

/** Next threshold that will vibrate, or null. Used for the "next vibration at…" hint. */
export function nextAlert(
  timer: TimerState,
  now: number,
  thresholds: readonly AlertThreshold[],
): AlertThreshold | null {
  const remaining = remainingMs(timer, now);
  const upcoming = eligibleThresholds(timer, thresholds).filter(
    (t) => t * 1000 < remaining && !timer.firedAlerts.includes(t),
  );
  return upcoming.length === 0 ? null : (Math.max(...upcoming) as AlertThreshold);
}

/** Remaining thresholds with the epoch ms at which they will be reached (for background scheduling). */
export function pendingAlertTimes(
  timer: TimerState,
  thresholds: readonly AlertThreshold[],
): { threshold: AlertThreshold; at: number }[] {
  if (timer.status !== 'running' || timer.endsAt === null) return [];
  const endsAt = timer.endsAt;
  return eligibleThresholds(timer, thresholds)
    .filter((t) => !timer.firedAlerts.includes(t))
    .map((t) => ({ threshold: t, at: endsAt - t * 1000 }));
}
