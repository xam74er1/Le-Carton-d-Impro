import { z } from 'zod';

import { normalize } from './search';
import type { Category, Gesture, ImproTheme, Rule, Family } from './types';

export const BACKUP_APP_ID = 'carton-impro';
export const BACKUP_VERSION = 1;

const iconSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('emoji'), value: z.string() }),
  z.object({ kind: z.literal('vector'), name: z.string() }),
  z.object({ kind: z.literal('image'), uri: z.string() }),
]);

const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: iconSchema,
  color: z.string().optional(),
  order: z.number(),
  isSystem: z.boolean(),
  defaultPlayers: z.number().nullable(),
  defaultDurationSec: z.number().nullable(),
  description: z.string().optional(),
});

const familySchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: iconSchema.optional(),
  order: z.number(),
});

const themeSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  nature: z.enum(['mixed', 'compared']),
  categoryId: z.string(),
  familyId: z.string().nullable(),
  players: z.number().nullable(),
  durationSec: z.number().positive(),
  icon: iconSchema.nullable(),
  favorite: z.boolean(),
  usedCount: z.number(),
  lastUsedAt: z.number().nullable(),
  notes: z.string().optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const teamSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  players: z.array(z.object({ id: z.string(), name: z.string(), number: z.number().nullable() })),
});

const ruleSchema = z.object({ id: z.string(), title: z.string(), body: z.string(), order: z.number() });

const gestureSchema = z.object({
  id: z.string(),
  name: z.string(),
  hint: z.string(),
  description: z.string(),
  icon: iconSchema,
  images: z.array(z.string()),
  order: z.number(),
});

export const backupSchema = z.object({
  app: z.literal(BACKUP_APP_ID),
  version: z.number(),
  exportedAt: z.number(),
  categories: z.array(categorySchema),
  families: z.array(familySchema),
  themes: z.array(themeSchema),
  // Teams now belong to matches; kept optional for files exported by v1.0.
  teams: z.array(teamSchema).optional(),
  rules: z.array(ruleSchema),
  gestures: z.array(gestureSchema),
});

export interface Backup {
  app: typeof BACKUP_APP_ID;
  version: number;
  exportedAt: number;
  categories: Category[];
  families: Family[];
  themes: ImproTheme[];
  rules: Rule[];
  gestures: Gesture[];
}

/** Files exported by v1.0 used "subcategories" / "subcategoryId" instead of families. */
function upgradeLegacy(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const data = raw as Record<string, unknown>;
  if (data.families || !data.subcategories) return data;
  const themes = Array.isArray(data.themes) ? (data.themes as Record<string, unknown>[]) : [];
  return {
    ...data,
    families: data.subcategories,
    themes: themes.map(({ subcategoryId, ...theme }) => ({ ...theme, familyId: theme.familyId ?? subcategoryId ?? null })),
  };
}

export function parseBackup(json: string): Backup | null {
  try {
    const result = backupSchema.safeParse(upgradeLegacy(JSON.parse(json)));
    return result.success ? (result.data as Backup) : null;
  } catch {
    return null;
  }
}

/** Merges by id, then skips library themes whose normalized title already exists. */
export function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const byId = new Map(current.map((item) => [item.id, item]));
  for (const item of incoming) byId.set(item.id, item);
  return [...byId.values()];
}

export function mergeThemes(current: ImproTheme[], incoming: ImproTheme[]): ImproTheme[] {
  const ids = new Set(current.map((th) => th.id));
  const titles = new Set(current.map((th) => normalize(th.title)));
  const added = incoming.filter((th) => !ids.has(th.id) && !titles.has(normalize(th.title)));
  const updated = current.map((th) => incoming.find((i) => i.id === th.id) ?? th);
  return [...updated, ...added];
}
