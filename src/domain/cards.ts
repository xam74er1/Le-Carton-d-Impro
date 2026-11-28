import { createId } from './id';
import { FREE_CATEGORY_ID } from './seed';
import type { Card, CardCategory, CardDraft, Category, ImproTheme } from './types';

/** Moves an item to a new index, returning a new array (unchanged reference on invalid indexes). */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Puts every card back to "to play": status and played duration are cleared, theme and settings are kept. */
export function resetCardsProgress(cards: Card[]): Card[] {
  return cards.map(({ playedDurationSec: _played, ...card }) => ({ ...card, status: 'todo' as const }));
}

export function createCard(draft: CardDraft, sourceThemeId: string | null = null): Card {
  return { ...draft, theme: draft.theme.trim(), id: createId(), status: 'todo', sourceThemeId };
}

/** Copies a library theme into a card draft. */
export function draftFromTheme(theme: ImproTheme): CardDraft {
  return {
    theme: theme.title,
    nature: theme.nature,
    category: { kind: 'library', id: theme.categoryId },
    players: theme.players,
    durationSec: theme.durationSec,
  };
}

export function defaultCardDraft(durationSec: number): CardDraft {
  return {
    theme: '',
    nature: 'mixed',
    category: { kind: 'library', id: FREE_CATEGORY_ID },
    players: null,
    durationSec,
  };
}

/** Display name of a card category; a deleted library category falls back to the free one. */
export function categoryName(category: CardCategory, categories: Category[]): string {
  if (category.kind === 'custom') return category.name;
  const found =
    categories.find((c) => c.id === category.id) ?? categories.find((c) => c.id === FREE_CATEGORY_ID);
  return found?.name ?? '';
}

export function findCategory(category: CardCategory, categories: Category[]): Category | undefined {
  return category.kind === 'library' ? categories.find((c) => c.id === category.id) : undefined;
}

/** First card after `cardId` that is still to be played (falls back to the first pending card). */
export function nextPendingCard(cards: Card[], cardId: string | null): Card | null {
  const pending = (c: Card) => c.status !== 'done';
  const index = cardId ? cards.findIndex((c) => c.id === cardId) : -1;
  const after = cards.slice(index + 1).find(pending);
  return after ?? cards.find((c) => pending(c) && c.id !== cardId) ?? null;
}
