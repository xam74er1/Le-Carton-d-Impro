import { useLocalSearchParams } from 'expo-router';
import { Plus, Trash2 } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FREE_CATEGORY_ID } from '@/domain/seed';
import { normalize } from '@/domain/search';
import type { IconRef, Nature } from '@/domain/types';
import { IconPickerSheet } from '@/features/themes/IconPickerSheet';
import { SearchableChips } from '@/features/themes/SearchableChips';
import { NaturePicker, PlayersAndDuration } from '@/features/themes/ThemeFields';
import { t } from '@/i18n/fr';
import { sortedByOrder, useLibraryStore } from '@/stores/libraryStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { confirm, promptText, toast } from '@/ui/feedback';
import { IconButton } from '@/ui/IconButton';
import { IconView } from '@/ui/IconView';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { goBackOr, TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { radius, spacing } from '@/ui/tokens';

const SUGGESTED: IconRef[] = [
  { kind: 'emoji', value: '🤖' },
  { kind: 'emoji', value: '❤️' },
  { kind: 'emoji', value: '🌳' },
  { kind: 'emoji', value: '⚽' },
];

function sameIcon(a: IconRef | null, b: IconRef | null): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export default function ThemeEditorScreen() {
  const p = usePalette();
  const params = useLocalSearchParams<{ id?: string; categoryId?: string; familyId?: string }>();
  const store = useLibraryStore();
  const categories = sortedByOrder(store.categories);
  const families = sortedByOrder(store.families);
  const defaultDuration = useSettingsStore((s) => s.settings.defaultThemeDurationSec);
  const existing = store.themes.find((th) => th.id === params.id);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [nature, setNature] = useState<Nature>(existing?.nature ?? 'mixed');
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? params.categoryId ?? FREE_CATEGORY_ID);
  const [familyId, setFamilyId] = useState<string | null>(existing?.familyId ?? params.familyId ?? null);
  const [players, setPlayers] = useState<number | null>(existing?.players ?? null);
  const [durationSec, setDurationSec] = useState(existing?.durationSec ?? defaultDuration);
  const [icon, setIcon] = useState<IconRef | null>(existing?.icon ?? null);
  const [picking, setPicking] = useState(false);

  const duplicate = useMemo(
    () =>
      title.trim().length > 0 &&
      store.themes.some((th) => th.id !== existing?.id && normalize(th.title) === normalize(title)),
    [title, store.themes, existing?.id],
  );

  // Show the current icon first when it is not one of the suggestions.
  const suggestions = icon && !SUGGESTED.some((s) => sameIcon(s, icon)) ? [icon, ...SUGGESTED.slice(0, 3)] : SUGGESTED;

  const save = () => {
    const draft = { title: title.trim(), nature, categoryId, familyId, players, durationSec, icon };
    if (existing) store.updateTheme(existing.id, draft);
    else store.addTheme(draft);
    goBackOr('/themes');
  };

  const remove = async () => {
    if (!existing) return;
    const ok = await confirm(t.themeEditor.deleteConfirm, {
      confirmLabel: t.common.delete,
      cancelLabel: t.common.cancel,
      destructive: true,
    });
    if (!ok) return;
    store.deleteTheme(existing.id);
    toast(t.library.deleted);
    goBackOr('/themes');
  };

  const newCategory = async (typedName?: string) => {
    const name = typedName ?? (await promptText(t.themeEditor.newCategory, { placeholder: t.themeEditor.namePlaceholder }));
    if (name) setCategoryId(store.addCategory(name));
  };

  const categoryItems = categories.map((c) => ({ id: c.id, name: c.name, icon: c.icon }));
  const categoryUsage = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const th of store.themes) counts[th.categoryId] = (counts[th.categoryId] ?? 0) + 1;
    return counts;
  }, [store.themes]);

  const newFamily = async () => {
    const name = await promptText(t.themeEditor.newFamily, { placeholder: t.themeEditor.namePlaceholder });
    if (name) setFamilyId(store.addFamily(name));
  };

  return (
    <Screen
      header={
        <TopBar
          title={existing ? t.themeEditor.editTitle : t.themeEditor.createTitle}
          right={
            existing ? (
              <IconButton label={t.common.delete} onPress={remove}>
                <Trash2 size={22} color={p.danger} />
              </IconButton>
            ) : null
          }
        />
      }
      footer={<Button label={t.themeEditor.save} onPress={save} disabled={!title.trim()} />}>
      <Txt variant="label">{t.themeEditor.theme}</Txt>
      <TextField
        large
        value={title}
        onChangeText={setTitle}
        placeholder={t.themeEditor.themePlaceholder}
        maxLength={80}
        accessibilityLabel={t.themeEditor.theme}
        autoFocus={!existing}
      />
      {duplicate ? (
        <Txt variant="caption" color={p.amber}>
          {t.themeEditor.duplicate}
        </Txt>
      ) : null}

      <Txt variant="label">{t.themeEditor.nature}</Txt>
      <NaturePicker value={nature} onChange={setNature} />

      <Txt variant="label">{t.themeEditor.category}</Txt>
      <SearchableChips
        items={categoryItems}
        selectedId={categoryId}
        onSelect={setCategoryId}
        onCreate={newCategory}
        usage={categoryUsage}
        searchPlaceholder={t.picker.searchPlaceholder}
      />

      <Txt variant="label">{t.themeEditor.family}</Txt>
      <View style={styles.wrap}>
        <Chip label={t.common.none} selected={familyId === null} onPress={() => setFamilyId(null)} />
        {families.map((s) => (
          <Chip key={s.id} label={s.name} selected={familyId === s.id} onPress={() => setFamilyId(s.id)} />
        ))}
        <Chip label={t.common.new} onPress={newFamily} />
      </View>

      <PlayersAndDuration players={players} durationSec={durationSec} onPlayers={setPlayers} onDuration={setDurationSec} />

      <Txt variant="label">{t.themeEditor.icon}</Txt>
      <View style={styles.icons}>
        {suggestions.map((s, i) => {
          const selected = sameIcon(s, icon);
          return (
            <Pressable
              key={`${i}-${JSON.stringify(s)}`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={s.kind === 'emoji' ? s.value : t.themeEditor.icon}
              onPress={() => setIcon(selected ? null : s)}
              style={[
                styles.iconCell,
                { backgroundColor: p.card, borderColor: selected ? p.primary : p.border, borderWidth: selected ? 2 : 1 },
              ]}>
              <IconView icon={s} size={32} />
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.themeEditor.addIcon}
          onPress={() => setPicking(true)}
          style={[styles.iconCell, { borderColor: p.border, borderStyle: 'dashed', borderWidth: 2 }]}>
          <Plus size={24} color={p.primary} />
        </Pressable>
      </View>

      <IconPickerSheet visible={picking} onClose={() => setPicking(false)} onPick={setIcon} allowRemove={!!icon} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  icons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  iconCell: { width: 60, height: 60, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
});
