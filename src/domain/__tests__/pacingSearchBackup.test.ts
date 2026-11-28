import { BACKUP_APP_ID, mergeThemes, parseBackup } from '../backup';
import { categoryName, createCard, defaultCardDraft, draftFromTheme, moveItem, nextPendingCard } from '../cards';
import { matchesQuery, normalize, parseThemeList, pickRandom } from '../search';
import { seedCategories, seedFamilies, seedThemes } from '../seed';

describe('cards', () => {
  const draft = (theme: string) => ({ ...defaultCardDraft(60), theme });
  const a = createCard(draft('A'));
  const b = createCard(draft('B'));
  const c = createCard(draft('C'));

  it('moves cards', () => {
    expect(moveItem([a, b, c], 0, 2).map((x) => x.theme)).toEqual(['B', 'C', 'A']);
    expect(moveItem([a, b], 0, 5)).toEqual([a, b]);
  });

  it('finds the next pending card after the current one', () => {
    const done = { ...b, status: 'done' as const };
    expect(nextPendingCard([a, done, c], a.id)?.id).toBe(c.id);
    expect(nextPendingCard([a, done, c], c.id)?.id).toBe(a.id);
    expect(nextPendingCard([{ ...a, status: 'done' }], a.id)).toBeNull();
  });

  it('copies a library theme into a card', () => {
    const d = draftFromTheme(seedThemes[6]);
    expect(d).toMatchObject({ theme: seedThemes[6].title, category: { kind: 'library', id: 'cat-western' } });
  });

  it('names library, deleted and custom categories', () => {
    expect(categoryName({ kind: 'library', id: 'cat-western' }, seedCategories)).toBe('Western');
    expect(categoryName({ kind: 'library', id: 'gone' }, seedCategories)).toBe('Libre');
    expect(categoryName({ kind: 'custom', name: 'Aventure' }, seedCategories)).toBe('Aventure');
  });
});

describe('search', () => {
  it('ignores accents and case', () => {
    expect(normalize('  Déménagement ')).toBe('demenagement');
    expect(matchesQuery('Un déménagement raté', 'DEMENAG rate')).toBe(true);
    expect(matchesQuery('Le frigo qui parle', 'robot')).toBe(false);
  });

  it('parses pasted lists, removing bullets and duplicates', () => {
    expect(parseThemeList('- Un robot\n\n2. Le frigo\n* un ROBOT\n')).toEqual(['Un robot', 'Le frigo']);
  });

  it('picks a random item', () => {
    expect(pickRandom([], () => 0)).toBeNull();
    expect(pickRandom(['a', 'b', 'c'], () => 0.99)).toBe('c');
  });
});

describe('backup', () => {
  const backup = {
    app: BACKUP_APP_ID,
    version: 1,
    exportedAt: 0,
    categories: seedCategories,
    families: seedFamilies,
    themes: seedThemes,
    teams: [],
    rules: [],
    gestures: [],
  };

  it('round-trips a valid backup', () => {
    expect(parseBackup(JSON.stringify(backup))?.themes).toHaveLength(seedThemes.length);
  });

  it('rejects invalid files', () => {
    expect(parseBackup('not json')).toBeNull();
    expect(parseBackup(JSON.stringify({ ...backup, app: 'other' }))).toBeNull();
  });

  it('skips imported themes whose title already exists', () => {
    const copy = { ...seedThemes[0], id: 'other-id', title: seedThemes[0].title.toUpperCase() };
    const fresh = { ...seedThemes[0], id: 'new-id', title: 'Tout nouveau' };
    const merged = mergeThemes(seedThemes, [copy, fresh]);
    expect(merged).toHaveLength(seedThemes.length + 1);
  });
});
