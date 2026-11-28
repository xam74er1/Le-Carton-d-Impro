import { normalize } from './search';
import type { ImproTheme } from './types';

export type ThemeSort = 'alpha' | 'recent' | 'played';

/**
 * Sorts themes without touching the input.
 * - alpha: A → Z (accent insensitive)
 * - recent: newest created first (a batch created together keeps its own order)
 * - played: most played first, then most recently played, then A → Z
 */
export function sortThemes(themes: ImproTheme[], mode: ThemeSort): ImproTheme[] {
  const byTitle = (a: ImproTheme, b: ImproTheme) => normalize(a.title).localeCompare(normalize(b.title), 'fr');
  const indexed = themes.map((theme, index) => ({ theme, index }));
  switch (mode) {
    case 'alpha':
      return [...themes].sort(byTitle);
    case 'recent':
      return indexed
        .sort((a, b) => b.theme.createdAt - a.theme.createdAt || a.index - b.index)
        .map((entry) => entry.theme);
    case 'played':
      return [...themes].sort(
        (a, b) => b.usedCount - a.usedCount || (b.lastUsedAt ?? 0) - (a.lastUsedAt ?? 0) || byTitle(a, b),
      );
  }
}
