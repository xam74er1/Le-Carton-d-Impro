import { ALL_THRESHOLDS, checkAlerts, eligibleThresholds, enabledThresholds, nextAlert, pendingAlertTimes } from '../alerts';
import { createTimer, startTimer } from '../timer';
import type { VibrationSettings } from '../types';

const allOn: VibrationSettings = { enabled: true, at120: true, at60: true, at30: true, at10: true, atEnd: true, globalTimer: false };

describe('alerts', () => {
  it('returns no thresholds when vibrations are disabled', () => {
    expect(enabledThresholds({ ...allOn, enabled: false })).toEqual([]);
    expect(enabledThresholds({ ...allOn, at30: false })).toEqual([120, 60, 10, 0]);
  });

  it('does not fire the 2 min or 1 min alert on a 1 min theme', () => {
    const timer = createTimer(60);
    expect(eligibleThresholds(timer, ALL_THRESHOLDS)).toEqual([30, 10, 0]);
    const running = startTimer(timer, 0);
    expect(checkAlerts(running, 0, ALL_THRESHOLDS).fire).toBeNull();
  });

  it('fires each threshold once, at the right time', () => {
    let timer = startTimer(createTimer(150), 0);
    expect(checkAlerts(timer, 29_000, ALL_THRESHOLDS).fire).toBeNull();
    let check = checkAlerts(timer, 30_000, ALL_THRESHOLDS); // 120 s left
    expect(check.fire).toBe(120);
    timer = { ...timer, firedAlerts: check.firedAlerts };
    expect(checkAlerts(timer, 31_000, ALL_THRESHOLDS).fire).toBeNull();
    check = checkAlerts(timer, 90_000, ALL_THRESHOLDS); // 60 s left
    expect(check.fire).toBe(60);
    timer = { ...timer, firedAlerts: check.firedAlerts };
    expect(checkAlerts(timer, 150_000, ALL_THRESHOLDS).fire).toBe(0);
  });

  it('fires only the most recent threshold after a background resume', () => {
    const timer = startTimer(createTimer(180), 0);
    const check = checkAlerts(timer, 175_000, ALL_THRESHOLDS); // 5 s left: 120, 60, 30, 10 crossed
    expect(check.fire).toBe(10);
    expect(check.firedAlerts.sort((a, b) => a - b)).toEqual([10, 30, 60, 120]);
  });

  it('ignores paused timers', () => {
    const timer = { ...createTimer(60), status: 'paused' as const, remainingMs: 5_000 };
    expect(checkAlerts(timer, 0, ALL_THRESHOLDS).fire).toBeNull();
  });

  it('announces the next vibration', () => {
    const timer = startTimer(createTimer(150), 0);
    expect(nextAlert(timer, 0, ALL_THRESHOLDS)).toBe(120);
    expect(nextAlert(timer, 100_000, ALL_THRESHOLDS)).toBe(30);
  });

  it('lists pending alert times for background scheduling', () => {
    const timer = startTimer(createTimer(90), 1_000);
    expect(pendingAlertTimes(timer, ALL_THRESHOLDS)).toEqual([
      { threshold: 60, at: 31_000 },
      { threshold: 30, at: 61_000 },
      { threshold: 10, at: 81_000 },
      { threshold: 0, at: 91_000 },
    ]);
  });
});
