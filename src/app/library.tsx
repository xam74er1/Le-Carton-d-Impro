import { router, useLocalSearchParams } from 'expo-router';
import { ClipboardPaste, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import type { ImproTheme } from '@/domain/types';
import { QuickAddSheet } from '@/features/themes/QuickAddSheet';
import { ThemeRow } from '@/features/themes/ThemeRow';
import { t } from '@/i18n/fr';
import { sortedByOrder, useLibraryStore } from '@/stores/libraryStore';
import { usePalette } from '@/ui/appearance';
import { choose, toastWithUndo } from '@/ui/feedback';
import { IconButton } from '@/ui/IconButton';
import { Screen } from '@/ui/Screen';
import { EmptyState } from '@/ui/Section';
import { TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

interface Group {
  key: string;
  title: string;
  themes: ImproTheme[];
}

/** Themes of one category grouped by family (or of one family grouped by category). */
export default function LibraryListScreen() {
  const p = usePalette();
  const { categoryId, familyId } = useLocalSearchParams<{ categoryId?: string; familyId?: string }>();
  const categories = sortedByOrder(useLibraryStore((s) => s.categories));
  const families = sortedByOrder(useLibraryStore((s) => s.families));
  const themes = useLibraryStore((s) => s.themes);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const deleteTheme = useLibraryStore((s) => s.deleteTheme);
  const restoreTheme = useLibraryStore((s) => s.restoreTheme);
  const [quickAdd, setQuickAdd] = useState(false);

  const byCategory = !!categoryId;
  const category = categories.find((c) => c.id === categoryId);
  const family = families.find((s) => s.id === familyId);
  const title = byCategory ? (category?.name ?? '') : (family?.name ?? '');
  const sorted = (list: ImproTheme[]) =>
    [...list].sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.title.localeCompare(b.title, 'fr'));

  const groups: Group[] = byCategory
    ? [
        ...families.map((s) => ({
          key: s.id,
          title: s.name,
          themes: sorted(themes.filter((th) => th.categoryId === categoryId && th.familyId === s.id)),
        })),
        {
          key: 'none',
          title: t.library.noFamily,
          themes: sorted(
            themes.filter(
              (th) => th.categoryId === categoryId && (!th.familyId || !families.some((s) => s.id === th.familyId)),
            ),
          ),
        },
      ]
    : categories.map((c) => ({
        key: c.id,
        title: c.name,
        themes: sorted(themes.filter((th) => th.familyId === familyId && th.categoryId === c.id)),
      }));
  const visibleGroups = groups.filter((g) => g.themes.length > 0);

  const edit = (id: string) => router.push({ pathname: '/theme-editor', params: { id } });
  const create = () =>
    router.push({ pathname: '/theme-editor', params: byCategory ? { categoryId } : { familyId } });

  const onLongPress = async (th: ImproTheme) => {
    const choice = await choose(th.title, [
      { value: 'edit', label: t.common.edit },
      { value: 'delete', label: t.common.delete, tone: 'danger' },
      { value: 'cancel', label: t.common.cancel },
    ]);
    if (choice === 'edit') edit(th.id);
    if (choice === 'delete') {
      const removed = deleteTheme(th.id);
      if (removed) toastWithUndo(t.library.deleted, t.common.undo, () => restoreTheme(removed));
    }
  };

  return (
    <Screen
      header={
        <TopBar
          title={title}
          right={
            <>
              <IconButton label={t.library.quickAdd} onPress={() => setQuickAdd(true)}>
                <ClipboardPaste size={22} color={p.text} />
              </IconButton>
              <IconButton label={t.library.create} variant="primary" onPress={create}>
                <Plus size={24} color={p.onPrimary} />
              </IconButton>
            </>
          }
        />
      }>
      {visibleGroups.length === 0 ? <EmptyState emoji="💡" title={t.library.emptyTitle} body={t.library.emptyBody} /> : null}
      {visibleGroups.map((group, gi) => (
        <Animated.View key={group.key} entering={FadeInDown.delay(gi * 40)} layout={LinearTransition} style={styles.group}>
          <View style={styles.groupHeader}>
            <Txt variant="heading" style={styles.flex}>
              {group.title}
            </Txt>
            <Txt variant="caption" tone="muted">
              {group.themes.length}
            </Txt>
          </View>
          {group.themes.map((th) => (
            <ThemeRow
              key={th.id}
              title={th.title}
              nature={th.nature}
              players={th.players}
              durationSec={th.durationSec}
              icon={th.icon}
              fallbackIcon={categories.find((c) => c.id === th.categoryId)?.icon}
              favorite={th.favorite}
              onToggleFavorite={() => toggleFavorite(th.id)}
              onPress={() => edit(th.id)}
              onLongPress={() => onLongPress(th)}
            />
          ))}
        </Animated.View>
      ))}
      <QuickAddSheet
        visible={quickAdd}
        onClose={() => setQuickAdd(false)}
        initialCategoryId={categoryId}
        initialFamilyId={familyId ?? null}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: spacing.sm },
  groupHeader: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
});
