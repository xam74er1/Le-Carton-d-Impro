import { addTime, createTimer, finishTimer, pauseTimer, progress, remainingMs, startTimer, toggleTimer } from '../timer';

describe('timer', () => {
  it('starts idle with the full duration', () => {
    const t = createTimer(90);
    expect(t.status).toBe('idle');
    expect(remainingMs(t, 0)).toBe(90_000);
  });

  it('derives remaining time from endsAt while running', () => {
    const t = startTimer(createTimer(60), 1_000);
    expect(t.endsAt).toBe(61_000);
    expect(remainingMs(t, 31_000)).toBe(30_000);
  });

  it('freezes on pause and resumes from the frozen value', () => {
    let t = startTimer(createTimer(60), 0);
    t = pauseTimer(t, 20_000);
    expect(t.status).toBe('paused');
    expect(remainingMs(t, 999_999)).toBe(40_000);
    t = startTimer(t, 100_000);
    expect(remainingMs(t, 110_000)).toBe(30_000);
  });

  it('toggles between running and paused', () => {
    let t = toggleTimer(createTimer(10), 0);
    expect(t.status).toBe('running');
    t = toggleTimer(t, 5_000);
    expect(t.status).toBe('paused');
    expect(t.remainingMs).toBe(5_000);
  });

  it('goes negative after zero (overtime)', () => {
    const t = startTimer(createTimer(10), 0);
    expect(remainingMs(t, 12_000)).toBe(-2_000);
    expect(progress(t, 12_000)).toBe(1);
  });

  it('adds time and re-arms thresholds that are in the future again', () => {
    let t = startTimer(createTimer(60), 0);
    t = { ...t, firedAlerts: [30] };
    t = addTime(t, 15_000, 35_000); // remaining 25s -> 40s
    expect(remainingMs(t, 35_000)).toBe(40_000);
    expect(t.firedAlerts).toEqual([]);
  });

  it('finishes with the current remaining value', () => {
    const t = finishTimer(startTimer(createTimer(60), 0), 45_000);
    expect(t.status).toBe('finished');
    expect(t.remainingMs).toBe(15_000);
  });
});
