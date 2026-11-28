import { FREE_CATEGORY_ID, seedCategories, seedThemes } from '../seed';

describe('seedCategories', () => {
  it('has unique ids, names and a contiguous order', () => {
    const ids = seedCategories.map((c) => c.id);
    const names = seedCategories.map((c) => c.name.trim().toLowerCase());
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
    expect(seedCategories.map((c) => c.order)).toEqual(seedCategories.map((_, i) => i));
  });

  it('keeps the free category first and the only system one', () => {
    expect(seedCategories[0].id).toBe(FREE_CATEGORY_ID);
    expect(seedCategories.filter((c) => c.isSystem)).toHaveLength(1);
  });

  it('keeps the referee categories before the ones added from the rules list', () => {
    const ids = seedCategories.map((c) => c.id);
    expect(ids.indexOf('cat-western')).toBeLessThan(ids.indexOf('cat-techno-drama'));
    expect(ids.indexOf('cat-techno-drama')).toBeLessThan(ids.indexOf('cat-no-limit'));
  });

  it('describes the categories that came with a rule text', () => {
    const trial = seedCategories.find((c) => c.id === 'cat-trial');
    expect(trial?.description).toMatch(/accusé/);
  });

  it('only references existing categories from the example themes', () => {
    const ids = new Set(seedCategories.map((c) => c.id));
    expect(seedThemes.filter((th) => !ids.has(th.categoryId))).toEqual([]);
  });
});
