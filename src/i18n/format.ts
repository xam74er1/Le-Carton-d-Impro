/** Locale-aware formatting helpers for French UI strings. */
import type { AlertThreshold, Nature } from '@/domain/types';

const pad = (n: number) => n.toString().padStart(2, '0');

/** "1:12", "45:00", "1:02:03"; negative values become overtime "+0:12". */
export function formatClock(ms: number, { minDigits = 1 }: { minDigits?: 1 | 2 } = {}): string {
  const overtime = ms < 0;
  // Round up while counting down so "0:00" only shows at zero.
  const totalSec = overtime ? Math.floor(-ms / 1000) : Math.ceil(ms / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const head = hours > 0 ? `${hours}:${pad(minutes)}` : minDigits === 2 ? pad(minutes) : `${minutes}`;
  return `${overtime ? '+' : ''}${head}:${pad(seconds)}`;
}

/** "45 s", "1 min", "1 min 30", "2 h 05". */
export function formatDuration(totalSec: number): string {
  if (totalSec < 60) return `${totalSec} s`;
  if (totalSec >= 3600) {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    return m ? `${h} h ${pad(m)}` : `${h} h`;
  }
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return s ? `${m} min ${pad(s)}` : `${m} min`;
}

export function formatMinutes(min: number): string {
  return formatDuration(min * 60);
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${Math.abs(count) <= 1 ? singular : pluralForm}`;
}

export function formatFouls(count: number): string {
  return plural(count, 'faute');
}

export function formatPoints(count: number): string {
  return plural(count, 'point');
}

export function formatPlayers(players: number | null, { short = false } = {}): string {
  if (players === null) return 'Illimité';
  if (short) return plural(players, 'joueur');
  return `${plural(players, 'joueur')} / équipe`;
}

export function formatNature(nature: Nature): string {
  return nature === 'mixed' ? 'Mixte' : 'Comparé';
}

export function formatThreshold(threshold: AlertThreshold): string {
  if (threshold === 0) return 'Fin du temps';
  return formatDuration(threshold);
}

export function formatThemeMeta(t: { nature: Nature; players: number | null; durationSec: number }): string {
  return `${formatNature(t.nature)} · ${formatPlayers(t.players, { short: true })} · ${formatDuration(t.durationSec)}`;
}

export function formatMatchName(date: Date): string {
  return `Match du ${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
}

/**
 * Parses a typed duration: "1:30" → 90 s, "2" or "1,5" → minutes, "45s" → seconds.
 * Returns seconds, or null when the text is not a duration.
 */
export function parseDurationInput(text: string): number | null {
  const value = text.trim().toLowerCase().replace(',', '.');
  const clock = value.match(/^(\d+):([0-5]?\d)$/);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  const seconds = value.match(/^(\d+)\s*s$/);
  if (seconds) return Number(seconds[1]);
  const minutes = value.match(/^(\d+(?:\.\d+)?)\s*(?:min|m)?$/);
  if (minutes) return Math.round(Number(minutes[1]) * 60);
  return null;
}

/** Parses a whole number of minutes ("45", "45 min"). */
export function parseMinutesInput(text: string): number | null {
  const match = text.trim().toLowerCase().match(/^(\d+)\s*(?:min|m)?$/);
  return match ? Number(match[1]) : null;
}

export function formatCount(count: number, singular: string, pluralForm?: string): string {
  return plural(count, singular, pluralForm);
}
