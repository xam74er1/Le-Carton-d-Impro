import type { TimerState } from './types';

/**
 * Pure countdown operations. Remaining time is always derived from an absolute
 * `endsAt` timestamp so pauses, backgrounding or slow JS frames never skew it.
 */

export function createTimer(durationSec: number): TimerState {
  return {
    durationSec,
    status: 'idle',
    endsAt: null,
    remainingMs: durationSec * 1000,
    firedAlerts: [],
  };
}

export function remainingMs(timer: TimerState, now: number): number {
  if (timer.status === 'running' && timer.endsAt !== null) {
    return timer.endsAt - now;
  }
  return timer.remainingMs;
}

/** Starts an idle timer or resumes a paused one. No-op when already running. */
export function startTimer(timer: TimerState, now: number): TimerState {
  if (timer.status === 'running') return timer;
  return { ...timer, status: 'running', endsAt: now + timer.remainingMs };
}

export function pauseTimer(timer: TimerState, now: number): TimerState {
  if (timer.status !== 'running') return timer;
  return { ...timer, status: 'paused', endsAt: null, remainingMs: remainingMs(timer, now) };
}

export function toggleTimer(timer: TimerState, now: number): TimerState {
  return timer.status === 'running' ? pauseTimer(timer, now) : startTimer(timer, now);
}

/** Freezes the timer at its current value and marks it finished. */
export function finishTimer(timer: TimerState, now: number): TimerState {
  return { ...timer, status: 'finished', endsAt: null, remainingMs: remainingMs(timer, now) };
}

export function resetTimer(timer: TimerState, durationSec = timer.durationSec): TimerState {
  return createTimer(durationSec);
}

/**
 * Adds (or removes, with a negative value) time. Thresholds that end up in the
 * future again are re-armed so they can vibrate a second time.
 */
export function addTime(timer: TimerState, deltaMs: number, now: number): TimerState {
  const nextRemaining = remainingMs(timer, now) + deltaMs;
  const firedAlerts = timer.firedAlerts.filter((t) => t * 1000 >= nextRemaining);
  if (timer.status === 'running' && timer.endsAt !== null) {
    return { ...timer, endsAt: timer.endsAt + deltaMs, firedAlerts };
  }
  return { ...timer, remainingMs: nextRemaining, firedAlerts };
}

/** Elapsed fraction in [0, 1]; 1 once zero is reached. */
export function progress(timer: TimerState, now: number): number {
  const total = timer.durationSec * 1000;
  if (total <= 0) return 1;
  const ratio = 1 - remainingMs(timer, now) / total;
  return Math.min(1, Math.max(0, ratio));
}

export function isOvertime(timer: TimerState, now: number): boolean {
  return remainingMs(timer, now) < 0;
}
