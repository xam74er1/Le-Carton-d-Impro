import { FREE_CATEGORY_ID } from './seed';
import { remainingMs } from './timer';
import type { Card, Match } from './types';

/** Forecast for one card that is still to be played. */
export interface CardPlan {
  /** Seconds from now until its caucus starts (0 = it is next). */
  startsInSec: number;
  /** Seconds from now until its play ends. */
  endsInSec: number;
  /** False when it would end after the global timer runs out. */
  fits: boolean;
}

export interface MatchPlan {
  /** Global time left, never negative. */
  remainingSec: number;
  /** Time still needed: running phase + (caucus + duration) of every card left. */
  plannedSec: number;
  /** remainingSec - plannedSec: negative = the plan does not fit. */
  slackSec: number;
  doneCount: number;
  todoCount: number;
  playedSec: number;
  /** Per card id, only for cards still to play (not the running one). */
  cards: Record<string, CardPlan>;
}

/** The card currently in caucus/play only counts as running when the match phase points at it. */
function isTodo(card: Card, phaseCardId: string | null): boolean {
  return card.status !== 'done' && card.id !== phaseCardId;
}

/**
 * Plans the rest of the match from the real clock: whatever the order or the
 * cards already played, the forecast is recomputed from what is left to do.
 */
export function planMatch(match: Pick<Match, 'cards' | 'phase' | 'globalTimer'>, now: number, caucusSec: number): MatchPlan {
  const phaseCardId = match.phase?.cardId ?? null;
  const phaseCard = match.cards.find((c) => c.id === phaseCardId);
  const remainingSec = Math.max(0, Math.ceil(remainingMs(match.globalTimer, now) / 1000));

  let cursor = 0;
  if (match.phase && phaseCard) {
    const left = Math.max(0, Math.ceil(remainingMs(match.phase.timer, now) / 1000));
    cursor = match.phase.kind === 'caucus' ? left + phaseCard.durationSec : left;
  }

  const cards: Record<string, CardPlan> = {};
  let todoCount = 0;
  for (const card of match.cards) {
    if (!isTodo(card, phaseCardId)) continue;
    todoCount += 1;
    const startsInSec = cursor;
    cursor += caucusSec + card.durationSec;
    cards[card.id] = { startsInSec, endsInSec: cursor, fits: cursor <= remainingSec };
  }

  const done = match.cards.filter((c) => c.status === 'done');
  return {
    remainingSec,
    plannedSec: cursor,
    slackSec: remainingSec - cursor,
    doneCount: done.length,
    todoCount,
    playedSec: done.reduce((sum, c) => sum + (c.playedDurationSec ?? c.durationSec), 0),
    cards,
  };
}

/** Index where a card should land to be played next: right after the running/done cards, before the other todo ones. */
export function nextSlotIndex(cards: Card[], cardId: string): number {
  const from = cards.findIndex((c) => c.id === cardId);
  const firstTodo = cards.findIndex((c) => c.status === 'todo' && c.id !== cardId);
  if (firstTodo < 0) return from;
  // Moving forward removes the card first, so the target shifts by one when it comes from before.
  return from < firstTodo ? firstTodo - 1 : firstTodo;
}

export interface MatchStats {
  total: number;
  mixed: number;
  compared: number;
  /** Cards whose category is the free one ("Libre"). */
  free: number;
}

/** Counts the cards of a match by type, whatever their status. */
export function matchStats(cards: Card[]): MatchStats {
  return {
    total: cards.length,
    mixed: cards.filter((c) => c.nature === 'mixed').length,
    compared: cards.filter((c) => c.nature === 'compared').length,
    free: cards.filter((c) => c.category.kind === 'library' && c.category.id === FREE_CATEGORY_ID).length,
  };
}
