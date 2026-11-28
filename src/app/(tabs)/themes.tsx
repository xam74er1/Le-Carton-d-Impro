import { router } from 'expo-router';
import { ChevronDown, ChevronRight, ClipboardPaste, Plus, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { matchesQuery } from '@/domain/search';
import { sortThemes, type ThemeSort } from '@/domain/themeSort';
import type { IconRef } from '@/domain/types';
import { QuickAddSheet } from '@/features/themes/QuickAddSheet';
import { ThemeRow } from '@/features/themes/ThemeRow';
import { t } from '@/i18n/fr';
import { sortedByOrder, useLibraryStore } from '@/stores/libraryStore';
import { usePalette } from '@/ui/appearance';
import { Chip } from '@/ui/Chip';
import { IconButton } from '@/ui/IconButton';
import { IconView } from '@/ui/IconView';
import { Screen } from '@/ui/Screen';
import { EmptyState } from '@/ui/Section';
import { SegmentedTabs } from '@/ui/SegmentedTabs';
import { cardShadow } from '@/ui/styles';
import { TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { fonts, radius, spacing } from '@/ui/tokens';

type Tab = 'all' | 'categories' | 'families' | 'favorites';

function Tile({ label, icon, count, onPress }: { label: string; icon?: IconRef; count: number; onPress: () => void }) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${count}`}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, { backgroundColor: p.card, opacity: pressed ? 0.8 : 1 }, cardShadow(p)]}>
      <IconView icon={icon ?? { kind: 'emoji', value: '🗂️' }} size={40} />
      <Txt variant="small" weight="medium" align="center" numberOfLines={2}>
        {label}
      </Txt>
      <Txt variant="caption" tone="muted">
        {count}
      </Txt>
    </Pressable>
  );
}

const byTitle = <T extends { title: string }>(list: T[]) => [...list].sort((a, b) => a.title.localeCompare(b.title, 'fr'));

export default function ThemesScreen() {
  const p = usePalette();
  const categories = sortedByOrder(useLibraryStore((s) => s.categories));
  const families = sortedByOrder(useLibraryStore((s) => s.families));
  const themes = useLibraryStore((s) => s.themes);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const [quickAdd, setQuickAdd] = useState(false);
  const [sort, setSort] = useState<ThemeSort>('alpha');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const results = useMemo(
    () => (query.trim() ? themes.filter((th) => matchesQuery(th.title, query)) : []),
    [themes, query],
  );
  const favorites = themes.filter((th) => th.favorite);
  const allThemes = useMemo(() => sortThemes(themes, sort), [themes, sort]);
  const familyGroups = useMemo(() => {
    const known = new Set(families.map((f) => f.id));
    return [
      ...families.map((f) => ({ key: f.id, title: f.name, icon: f.icon, list: byTitle(themes.filter((th) => th.familyId === f.id)) })),
      {
        key: 'none',
        title: t.library.noFamily,
        icon: undefined,
        list: byTitle(themes.filter((th) => !th.familyId || !known.has(th.familyId))),
      },
    ].filter((g) => g.list.length > 0);
  }, [themes, families]);
  const categoryIcon = (id: string) => categories.find((c) => c.id === id)?.icon;
  const caption = (th: (typeof themes)[number]) =>
    [categories.find((c) => c.id === th.categoryId)?.name, families.find((f) => f.id === th.familyId)?.name]
      .filter(Boolean)
      .join(' · ');

  const openList = (params: { categoryId?: string; familyId?: string }) =>
    router.push({ pathname: '/library', params });

  const renderTheme = (th: (typeof themes)[number]) => (
    <ThemeRow
      key={th.id}
      title={th.title}
      nature={th.nature}
      players={th.players}
      durationSec={th.durationSec}
      icon={th.icon}
      fallbackIcon={categoryIcon(th.categoryId)}
      favorite={th.favorite}
      onToggleFavorite={() => toggleFavorite(th.id)}
      caption={caption(th)}
      onPress={() => router.push({ pathname: '/theme-editor', params: { id: th.id } })}
    />
  );

  return (
    <Screen
      bottomInset={false}
      header={
        <TopBar
          title={t.library.title}
          onBack={null}
          left={
            <IconButton label={t.library.quickAdd} onPress={() => setQuickAdd(true)}>
              <ClipboardPaste size={22} color={p.text} />
            </IconButton>
          }
          right={
            <IconButton label={t.library.create} variant="primary" onPress={() => router.push('/theme-editor')}>
              <Plus size={24} color={p.onPrimary} />
            </IconButton>
          }
        />
      }>
      <View style={[styles.search, { backgroundColor: p.card, borderColor: p.border }]}>
        <Search size={18} color={p.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t.library.searchPlaceholder}
          placeholderTextColor={p.textMuted}
          style={[styles.searchInput, { color: p.text }]}
          accessibilityLabel={t.common.search}
        />
      </View>

      {query.trim() ? (
        <Animated.View entering={FadeIn} style={styles.list}>
          <Txt variant="heading">{t.library.results}</Txt>
          {results.length === 0 ? <EmptyState emoji="🔍" title={t.cardEditor.empty} /> : results.map(renderTheme)}
        </Animated.View>
      ) : (
        <>
          <SegmentedTabs
            look="underline"
            options={[
              { value: 'all', label: t.library.tabAll },
              { value: 'categories', label: t.library.tabCategories },
              { value: 'families', label: t.library.tabFamilies },
              { value: 'favorites', label: t.library.tabFavorites },
            ]}
            value={tab}
            onChange={setTab}
          />
          {tab === 'all' ? (
            <View style={styles.list}>
              {allThemes.length === 0 ? (
                <EmptyState emoji="💡" title={t.library.emptyTitle} body={t.library.emptyBody} />
              ) : (
                <>
                  <View style={styles.sortRow}>
                    {(
                      [
                        ['alpha', t.library.sortAlpha],
                        ['recent', t.library.sortRecent],
                        ['played', t.library.sortPlayed],
                      ] as const
                    ).map(([value, label]) => (
                      <Chip key={value} compact label={label} selected={sort === value} onPress={() => setSort(value)} />
                    ))}
                    <Txt variant="caption" tone="muted" style={styles.sortCount}>
                      {t.library.allCount(allThemes.length)}
                    </Txt>
                  </View>
                  {allThemes.map(renderTheme)}
                </>
              )}
            </View>
          ) : tab === 'favorites' ? (
            <View style={styles.list}>
              {favorites.length === 0 ? (
                <EmptyState emoji="⭐" title={t.library.emptyTitle} body={t.library.favoritesEmpty} />
              ) : (
                favorites.map(renderTheme)
              )}
            </View>
          ) : tab === 'families' ? (
            <View style={styles.groups}>
              {familyGroups.length === 0 ? <EmptyState emoji="💡" title={t.library.emptyTitle} body={t.library.emptyBody} /> : null}
              {familyGroups.map((g) => {
                const closed = !!collapsed[g.key];
                return (
                  <View key={g.key} style={styles.list}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={g.title}
                      accessibilityState={{ expanded: !closed }}
                      onPress={() => setCollapsed((c) => ({ ...c, [g.key]: !closed }))}
                      style={styles.groupHeader}>
                      {g.icon ? <IconView icon={g.icon} size={22} /> : null}
                      <Txt variant="heading" style={styles.groupTitle}>
                        {g.title}
                      </Txt>
                      <Txt variant="caption" tone="muted">
                        {g.list.length}
                      </Txt>
                      {closed ? <ChevronRight size={20} color={p.textMuted} /> : <ChevronDown size={20} color={p.textMuted} />}
                    </Pressable>
                    {closed ? null : g.list.map(renderTheme)}
                  </View>
                );
              })}
            </View>
          ) : (
            <>
              <View style={styles.grid}>
                {categories.map((c) => (
                  <Tile
                    key={c.id}
                    label={c.name}
                    icon={c.icon}
                    count={themes.filter((th) => th.categoryId === c.id).length}
                    onPress={() => openList({ categoryId: c.id })}
                  />
                ))}
              </View>
              <Txt variant="caption" tone="secondary" align="center">
                {t.library.hint}
              </Txt>
            </>
          )}
        </>
      )}
      <View style={{ height: spacing.xl }} />
      <QuickAddSheet visible={quickAdd} onClose={() => setQuickAdd(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    height: 50,
  },
  searchInput: { flex: 1, fontFamily: fonts.regular, fontSize: 15, height: '100%' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: {
    width: '30.5%',
    flexGrow: 1,
    maxWidth: '32%',
    aspectRatio: 0.95,
    borderRadius: radius.tile,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  list: { gap: spacing.md },
  groups: { gap: spacing.xl },
  sortRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  sortCount: { marginLeft: 'auto' },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 40 },
  groupTitle: { flex: 1 },
});
