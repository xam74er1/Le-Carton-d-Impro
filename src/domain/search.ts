/** Lower-cases and strips diacritics so "deménagement" matches "Déménagement". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Every word of the query must appear in the text (accent and case insensitive). */
export function matchesQuery(text: string, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalize(text);
  return words.every((w) => haystack.includes(w));
}

/** Splits a pasted multi-line text into unique, non-empty theme titles. */
export function parseThemeList(text: string): string[] {
  const seen = new Set<string>();
  const titles: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const title = raw.replace(/^\s*[-*•\d.)]+\s*/, '').trim();
    const key = normalize(title);
    if (title && !seen.has(key)) {
      seen.add(key);
      titles.push(title.slice(0, 80));
    }
  }
  return titles;
}

export function pickRandom<T>(items: T[], random: () => number = Math.random): T | null {
  if (items.length === 0) return null;
  return items[Math.floor(random() * items.length)] ?? null;
}
