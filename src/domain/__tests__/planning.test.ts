import { matchStats, nextSlotIndex, planMatch } from '../planning';
import { createTimer, startTimer } from '../timer';
import type { Card, Match } from '../types';

const card = (id: string, durationSec: number, status: Card['status'] = 'todo', extra: Partial<Card> = {}): Card => ({
  id,
  theme: id,
  nature: 'mixed',
  category: { kind: 'library', id: 'cat-free' },
  players: null,
  durationSec,
  status,
  sourceThemeId: null,
  ...extra,
});

const NOW = 1_000_000;
const base = (cards: Card[], globalSec: number, phase: Match['phase'] = null) => ({
  cards,
  phase,
  globalTimer: createTimer(globalSec),
});

describe('planMatch', () => {
  it('adds caucus + duration for each card left and computes the slack', () => {
    const plan = planMatch(base([card('a', 120), card('b', 180)], 600), NOW, 20);
    expect(plan.plannedSec).toBe(120 + 20 + 180 + 20);
    expect(plan.slackSec).toBe(600 - 340);
    expect(plan.cards.a).toEqual({ startsInSec: 0, endsInSec: 140, fits: true });
    expect(plan.cards.b).toEqual({ startsInSec: 140, endsInSec: 340, fits: true });
  });

  it('flags cards that end after the global timer and reports a negative slack', () => {
    const plan = planMatch(base([card('a', 300), card('b', 300)], 400), NOW, 0);
    expect(plan.cards.a.fits).toBe(true);
    expect(plan.cards.b.fits).toBe(false);
    expect(plan.slackSec).toBe(-200);
  });

  it('ignores played cards and counts their played time', () => {
    const plan = planMatch(base([card('a', 120, 'done', { playedDurationSec: 95 }), card('b', 60)], 600), NOW, 0);
    expect(plan.doneCount).toBe(1);
    expect(plan.todoCount).toBe(1);
    expect(plan.playedSec).toBe(95);
    expect(plan.plannedSec).toBe(60);
    expect(plan.cards.a).toBeUndefined();
  });

  it('starts the forecast after the running phase (caucus then full play)', () => {
    const phase = { cardId: 'a', kind: 'caucus' as const, timer: startTimer(createTimer(20), NOW) };
    const plan = planMatch(base([card('a', 120, 'caucus'), card('b', 60)], 900, phase), NOW + 5000, 20);
    // 15 s of caucus left + 120 s of play, then b.
    expect(plan.cards.b.startsInSec).toBe(135);
    expect(plan.plannedSec).toBe(135 + 80);
    expect(plan.cards.a).toBeUndefined();
  });

  it('does not go negative once the global time is over', () => {
    const match = base([card('a', 60)], 10);
    match.globalTimer = { ...match.globalTimer, status: 'finished', remainingMs: -5000 };
    const plan = planMatch(match, NOW, 0);
    expect(plan.remainingSec).toBe(0);
    expect(plan.cards.a.fits).toBe(false);
  });
});

describe('nextSlotIndex', () => {
  const cards = [card('d', 60, 'done'), card('a', 60), card('b', 60), card('c', 60)];
  it('puts a later card right before the first todo card', () => {
    expect(nextSlotIndex(cards, 'c')).toBe(1);
  });
  it('keeps the index when the card is already the first todo', () => {
    expect(nextSlotIndex(cards, 'a')).toBe(1);
  });
  it('returns the same index when there is no other todo card', () => {
    expect(nextSlotIndex([card('a', 60)], 'a')).toBe(0);
  });
});

describe('matchStats', () => {
  it('counts cards by nature and free category, whatever their status', () => {
    const cards = [
      card('a', 60),
      card('b', 60, 'done', { nature: 'compared' }),
      card('c', 60, 'todo', { nature: 'compared', category: { kind: 'library', id: 'cat-western' } }),
      card('d', 60, 'todo', { category: { kind: 'custom', name: 'Libre' } }),
    ];
    expect(matchStats(cards)).toEqual({ total: 4, mixed: 2, compared: 2, free: 2 });
  });
});
