import { useLocalSearchParams } from 'expo-router';
import { Lock, Pencil, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { IconRef } from '@/domain/types';
import { IconPickerSheet } from '@/features/themes/IconPickerSheet';
import { t } from '@/i18n/fr';
import { sortedByOrder, useLibraryStore } from '@/stores/libraryStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { confirm, promptText } from '@/ui/feedback';
import { IconButton } from '@/ui/IconButton';
import { IconView } from '@/ui/IconView';
import { Screen } from '@/ui/Screen';
import { DragHandle, SortableList } from '@/ui/SortableList';
import { TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { sizes, spacing } from '@/ui/tokens';

interface Item {
  id: string;
  name: string;
  icon?: IconRef;
  isSystem: boolean;
  count: number;
}

/** Rename, re-icon, reorder and delete categories or families. */
export default function ManageScreen() {
  const p = usePalette();
  const { kind } = useLocalSearchParams<{ kind: 'categories' | 'families' }>();
  const isCategories = kind !== 'families';
  const store = useLibraryStore();
  const [iconFor, setIconFor] = useState<string | null>(null);

  const items: Item[] = isCategories
    ? sortedByOrder(store.categories).map((c) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        isSystem: c.isSystem,
        count: store.themes.filter((th) => th.categoryId === c.id).length,
      }))
    : sortedByOrder(store.families).map((s) => ({
        id: s.id,
        name: s.name,
        icon: s.icon,
        isSystem: false,
        count: store.themes.filter((th) => th.familyId === s.id).length,
      }));

  const move = isCategories ? store.moveCategory : store.moveFamily;

  const rename = async (item: Item) => {
    const name = await promptText(t.manage.rename, { initial: item.name });
    if (!name) return;
    if (isCategories) store.updateCategory(item.id, { name });
    else store.updateFamily(item.id, { name });
  };

  const remove = async (item: Item) => {
    const ok = await confirm(
      isCategories ? t.manage.deleteCategoryConfirm(item.count) : t.manage.deleteFamilyConfirm(item.count),
      { confirmLabel: t.common.delete, cancelLabel: t.common.cancel, destructive: true },
    );
    if (!ok) return;
    if (isCategories) store.deleteCategory(item.id);
    else store.deleteFamily(item.id);
  };

  const add = async () => {
    const name = await promptText(isCategories ? t.themeEditor.newCategory : t.themeEditor.newFamily, {
      placeholder: t.themeEditor.namePlaceholder,
    });
    if (!name) return;
    if (isCategories) store.addCategory(name);
    else store.addFamily(name);
  };

  const setIcon = (icon: IconRef | null) => {
    if (!iconFor || !icon) return;
    if (isCategories) store.updateCategory(iconFor, { icon });
    else store.updateFamily(iconFor, { icon });
  };

  return (
    <Screen
      scroll={false}
      padded={false}
      header={<TopBar title={isCategories ? t.manage.categoriesTitle : t.manage.familiesTitle} />}>
      <SortableList
        data={items}
        keyExtractor={(item) => item.id}
        onMove={move}
        contentContainerStyle={styles.list}
        header={
          <Txt variant="caption" tone="muted" style={styles.hint}>
            {t.manage.dragHint}
          </Txt>
        }
        footer={<Button label={t.manage.add} variant="secondary" onPress={add} style={styles.add} />}
        renderItem={(item, index) => (
          <View style={styles.cell}>
            <Card style={styles.row}>
              <DragHandle index={index} count={items.length} onMove={move} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.themeEditor.icon}
                onPress={() => setIconFor(item.id)}>
                <IconView icon={item.icon ?? { kind: 'emoji', value: '🗂️' }} size={26} tile />
              </Pressable>
              <View style={styles.flex}>
                <Txt variant="label" numberOfLines={1}>
                  {item.name}
                </Txt>
                <Txt variant="caption" tone="secondary">
                  {item.isSystem ? t.manage.systemLocked : t.manage.themeCount(item.count)}
                </Txt>
              </View>
              {item.isSystem ? (
                <Lock size={18} color={p.textMuted} />
              ) : (
                <>
                  <IconButton label={t.manage.rename} onPress={() => rename(item)} size={38}>
                    <Pencil size={18} color={p.textSecondary} />
                  </IconButton>
                  <IconButton label={t.common.delete} onPress={() => remove(item)} size={38}>
                    <Trash2 size={18} color={p.danger} />
                  </IconButton>
                </>
              )}
            </Card>
          </View>
        )}
      />
      <IconPickerSheet visible={!!iconFor} onClose={() => setIconFor(null)} onPick={setIcon} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl, width: '100%', maxWidth: sizes.maxContent + spacing.screen * 2, alignSelf: 'center' },
  hint: { paddingBottom: spacing.md },
  cell: { paddingBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, minHeight: 64 },
  flex: { flex: 1 },
  add: { marginTop: spacing.sm },
});
