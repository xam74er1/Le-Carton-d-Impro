import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { matchesQuery, normalize } from '@/domain/search';
import type { IconRef } from '@/domain/types';
import { t } from '@/i18n/fr';
import { Chip } from '@/ui/Chip';
import { IconView } from '@/ui/IconView';
import { TextField } from '@/ui/TextField';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

export interface ChipItem {
  id: string;
  name: string;
  icon?: IconRef;
}

interface SearchableChipsProps {
  items: ChipItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** "Nouvelle" button; receives the typed text (if any) so it can create the item directly. */
  onCreate?: (typedName?: string) => void;
  /** Extra chips shown at the end (e.g. "Autre…"). */
  extra?: ReactNode;
  /** How many items per id are used (most used ones are suggested while nothing is typed). */
  usage?: Record<string, number>;
  searchPlaceholder: string;
  /** Items suggested while the search box is empty. */
  suggestionCount?: number;
  /** Max results displayed while searching. */
  maxResults?: number;
}

const byName = (a: ChipItem, b: ChipItem) => normalize(a.name).localeCompare(normalize(b.name), 'fr');

/**
 * Chip picker for long lists (hundreds of categories): alphabetical, with a search box.
 * Without a query only the selected item and the most used ones are shown.
 */
export function SearchableChips({
  items,
  selectedId,
  onSelect,
  onCreate,
  extra,
  usage = {},
  searchPlaceholder,
  suggestionCount = 8,
  maxResults = 30,
}: SearchableChipsProps) {
  const [query, setQuery] = useState('');
  const sorted = useMemo(() => [...items].sort(byName), [items]);
  const typed = query.trim();

  const { shown, hidden } = useMemo(() => {
    if (typed) {
      const matches = sorted.filter((item) => matchesQuery(item.name, typed));
      return { shown: matches.slice(0, maxResults), hidden: Math.max(0, matches.length - maxResults) };
    }
    const popular = [...sorted]
      .sort((a, b) => (usage[b.id] ?? 0) - (usage[a.id] ?? 0) || byName(a, b))
      .slice(0, suggestionCount);
    const selected = sorted.find((item) => item.id === selectedId);
    const base = selected && !popular.some((item) => item.id === selected.id) ? [...popular, selected] : popular;
    return { shown: base.sort(byName), hidden: 0 };
  }, [sorted, typed, usage, selectedId, suggestionCount, maxResults]);

  const exact = typed ? sorted.some((item) => normalize(item.name) === normalize(typed)) : true;

  return (
    <View style={styles.box}>
      <TextField
        value={query}
        onChangeText={setQuery}
        placeholder={searchPlaceholder}
        accessibilityLabel={searchPlaceholder}
        maxLength={40}
      />
      <View style={styles.wrap}>
        {shown.map((item) => (
          <Chip
            key={item.id}
            compact
            label={item.name}
            icon={item.icon ? <IconView icon={item.icon} size={16} /> : undefined}
            selected={selectedId === item.id}
            onPress={() => onSelect(item.id)}
          />
        ))}
        {onCreate && typed && !exact ? (
          <Chip compact label={t.picker.create(typed)} onPress={() => onCreate(typed)} />
        ) : null}
        {onCreate ? <Chip compact label={t.common.new} onPress={() => onCreate()} /> : null}
        {extra}
      </View>
      {typed && shown.length === 0 ? (
        <Txt variant="caption" tone="secondary">
          {t.picker.noMatch}
        </Txt>
      ) : null}
      {hidden > 0 ? (
        <Txt variant="caption" tone="secondary">
          {t.picker.more(hidden)}
        </Txt>
      ) : null}
      {!typed ? (
        <Txt variant="caption" tone="muted">
          {t.picker.hint}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
