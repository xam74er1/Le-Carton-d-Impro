import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { mergeById, mergeThemes } from '@/domain/backup';
import { createId } from '@/domain/id';
import { moveItem } from '@/domain/cards';
import { FREE_CATEGORY_ID, seedCategories, seedFamilies, seedThemes } from '@/domain/seed';
import type { Category, IconRef, ImproTheme, Family, ThemeDraft } from '@/domain/types';

import { persistOptions } from './persist';

interface LibraryData {
  categories: Category[];
  families: Family[];
  themes: ImproTheme[];
}

interface LibraryState extends LibraryData {
  addCategory: (name: string, icon?: IconRef) => string;
  updateCategory: (id: string, patch: Partial<Omit<Category, 'id' | 'isSystem'>>) => void;
  deleteCategory: (id: string) => void;
  moveCategory: (from: number, to: number) => void;

  addFamily: (name: string, icon?: IconRef) => string;
  updateFamily: (id: string, patch: Partial<Omit<Family, 'id'>>) => void;
  deleteFamily: (id: string) => void;
  moveFamily: (from: number, to: number) => void;

  addTheme: (draft: ThemeDraft) => string;
  addThemes: (titles: string[], base: Omit<ThemeDraft, 'title'>) => number;
  updateTheme: (id: string, patch: Partial<ThemeDraft>) => void;
  deleteTheme: (id: string) => ImproTheme | null;
  restoreTheme: (theme: ImproTheme) => void;
  toggleFavorite: (id: string) => void;
  markUsed: (id: string) => void;

  /** Removes every theme (categories and families are kept). */
  deleteAllThemes: () => void;
  /** Removes every category except the system "Libre" one; their themes move to "Libre". */
  deleteAllCategories: () => void;
  importData: (data: LibraryData, mode: 'merge' | 'replace') => void;
  reset: () => void;
}

const seed = (): LibraryData => ({
  categories: seedCategories,
  families: seedFamilies,
  themes: seedThemes,
});

const sortByOrder = <T extends { order: number }>(items: T[]) => [...items].sort((a, b) => a.order - b.order);
const reindex = <T extends { order: number }>(items: T[]) => items.map((item, order) => ({ ...item, order }));

function newTheme(draft: ThemeDraft, now: number): ImproTheme {
  return { ...draft, id: createId(), favorite: false, usedCount: 0, lastUsedAt: null, createdAt: now, updatedAt: now };
}

/** v1 stored "subcategories" / "subcategoryId"; v2 calls them families. */
function migrateLibrary(persisted: unknown, fromVersion: number): LibraryData {
  const data = persisted as Record<string, unknown>;
  if (fromVersion >= 2) return data as unknown as LibraryData;
  const themes = (data.themes as (ImproTheme & { subcategoryId?: string | null })[] | undefined) ?? [];
  return {
    categories: (data.categories as Category[] | undefined) ?? seedCategories,
    families: (data.subcategories as Family[] | undefined) ?? seedFamilies,
    themes: themes.map(({ subcategoryId, ...theme }) => ({ ...theme, familyId: theme.familyId ?? subcategoryId ?? null })),
  };
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      ...seed(),

      addCategory: (name, icon = { kind: 'emoji', value: '🎭' }) => {
        const id = createId();
        set((s) => ({
          categories: [
            ...s.categories,
            { id, name: name.trim(), icon, order: s.categories.length, isSystem: false, defaultPlayers: null, defaultDurationSec: null },
          ],
        }));
        return id;
      },
      updateCategory: (id, patch) =>
        set((s) => ({
          categories: s.categories.map((c) =>
            // The system "Libre" category keeps its name.
            c.id === id ? { ...c, ...patch, name: c.isSystem ? c.name : (patch.name ?? c.name) } : c,
          ),
        })),
      deleteCategory: (id) =>
        set((s) => {
          const target = s.categories.find((c) => c.id === id);
          if (!target || target.isSystem) return s;
          return {
            categories: reindex(sortByOrder(s.categories.filter((c) => c.id !== id))),
            themes: s.themes.map((th) => (th.categoryId === id ? { ...th, categoryId: FREE_CATEGORY_ID } : th)),
          };
        }),
      moveCategory: (from, to) =>
        set((s) => ({ categories: reindex(moveItem(sortByOrder(s.categories), from, to)) })),

      addFamily: (name, icon) => {
        const id = createId();
        set((s) => ({ families: [...s.families, { id, name: name.trim(), icon, order: s.families.length }] }));
        return id;
      },
      updateFamily: (id, patch) =>
        set((s) => ({ families: s.families.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      deleteFamily: (id) =>
        set((s) => ({
          families: reindex(sortByOrder(s.families.filter((c) => c.id !== id))),
          themes: s.themes.map((th) => (th.familyId === id ? { ...th, familyId: null } : th)),
        })),
      moveFamily: (from, to) =>
        set((s) => ({ families: reindex(moveItem(sortByOrder(s.families), from, to)) })),

      addTheme: (draft) => {
        const theme = newTheme({ ...draft, title: draft.title.trim() }, Date.now());
        set((s) => ({ themes: [...s.themes, theme] }));
        return theme.id;
      },
      addThemes: (titles, base) => {
        const now = Date.now();
        const created = titles.map((title) => newTheme({ ...base, title }, now));
        set((s) => ({ themes: [...s.themes, ...created] }));
        return created.length;
      },
      updateTheme: (id, patch) =>
        set((s) => ({
          themes: s.themes.map((th) => (th.id === id ? { ...th, ...patch, updatedAt: Date.now() } : th)),
        })),
      deleteTheme: (id) => {
        const theme = get().themes.find((th) => th.id === id) ?? null;
        set((s) => ({ themes: s.themes.filter((th) => th.id !== id) }));
        return theme;
      },
      restoreTheme: (theme) => set((s) => ({ themes: [...s.themes.filter((th) => th.id !== theme.id), theme] })),
      toggleFavorite: (id) =>
        set((s) => ({ themes: s.themes.map((th) => (th.id === id ? { ...th, favorite: !th.favorite } : th)) })),
      markUsed: (id) =>
        set((s) => ({
          themes: s.themes.map((th) =>
            th.id === id ? { ...th, usedCount: th.usedCount + 1, lastUsedAt: Date.now() } : th,
          ),
        })),

      deleteAllThemes: () => set({ themes: [] }),
      deleteAllCategories: () =>
        set((s) => ({
          categories: reindex(sortByOrder(s.categories.filter((c) => c.isSystem))),
          themes: s.themes.map((th) => ({ ...th, categoryId: FREE_CATEGORY_ID })),
        })),
      importData: (data, mode) =>
        set((s) => {
          if (mode === 'replace') {
            // The system category must always exist.
            const hasFree = data.categories.some((c) => c.id === FREE_CATEGORY_ID);
            return {
              categories: hasFree ? data.categories : [seedCategories[0], ...data.categories],
              families: data.families,
              themes: data.themes,
            };
          }
          return {
            categories: reindex(sortByOrder(mergeById(s.categories, data.categories))),
            families: reindex(sortByOrder(mergeById(s.families, data.families))),
            themes: mergeThemes(s.themes, data.themes),
          };
        }),
      reset: () => set(seed()),
    }),
    persistOptions<LibraryState, LibraryData>(
      'library',
      (s) => ({ categories: s.categories, families: s.families, themes: s.themes }),
      { version: 2, migrate: migrateLibrary },
    ),
  ),
);

/** Categories sorted by user order. */
export const useCategories = () => useLibraryStore((s) => s.categories);
export const useFamilies = () => useLibraryStore((s) => s.families);
export const useThemes = () => useLibraryStore((s) => s.themes);

export function sortedByOrder<T extends { order: number }>(items: T[]): T[] {
  return sortByOrder(items);
}
