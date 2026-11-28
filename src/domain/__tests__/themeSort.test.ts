import { sortThemes } from '../themeSort';
import type { ImproTheme } from '../types';

const theme = (title: string, createdAt: number, usedCount = 0, lastUsedAt: number | null = null): ImproTheme => ({
  id: title,
  title,
  nature: 'mixed',
  categoryId: 'cat-free',
  familyId: null,
  players: null,
  durationSec: 60,
  icon: null,
  favorite: false,
  usedCount,
  lastUsedAt,
  createdAt,
  updatedAt: createdAt,
});

const titles = (list: ImproTheme[]) => list.map((th) => th.title);

describe('sortThemes', () => {
  const list = [theme('Zèbre', 10, 1, 100), theme('éléphant', 30, 5, 50), theme('Abeille', 20, 5, 90)];

  it('sorts alphabetically, ignoring accents and case', () => {
    expect(titles(sortThemes(list, 'alpha'))).toEqual(['Abeille', 'éléphant', 'Zèbre']);
  });

  it('puts the newest first and keeps a batch in its original order', () => {
    const batch = [theme('Un', 50), theme('Deux', 50), theme('Trois', 50), theme('Ancien', 5)];
    expect(titles(sortThemes(batch, 'recent'))).toEqual(['Un', 'Deux', 'Trois', 'Ancien']);
    expect(titles(sortThemes(list, 'recent'))).toEqual(['éléphant', 'Abeille', 'Zèbre']);
  });

  it('puts the most played first, then the most recently played', () => {
    expect(titles(sortThemes(list, 'played'))).toEqual(['Abeille', 'éléphant', 'Zèbre']);
  });

  it('does not modify the input', () => {
    const copy = [...list];
    sortThemes(list, 'alpha');
    expect(list).toEqual(copy);
  });
});
