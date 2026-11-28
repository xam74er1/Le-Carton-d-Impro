import { Search, Shuffle } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { defaultCardDraft, draftFromTheme } from '@/domain/cards';
import { FREE_CATEGORY_ID } from '@/domain/seed';
import { matchesQuery, pickRandom } from '@/domain/search';
import type { Card, CardDraft, ImproTheme } from '@/domain/types';
import { NaturePicker, PlayersAndDuration } from '@/features/themes/ThemeFields';
import { ThemeRow } from '@/features/themes/ThemeRow';
import { t } from '@/i18n/fr';
import { useLibraryStore } from '@/stores/libraryStore';
import { useMatchStore } from '@/stores/matchStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { IconButton } from '@/ui/IconButton';
import { EmptyState, Row } from '@/ui/Section';
import { SegmentedTabs } from '@/ui/SegmentedTabs';
import { Sheet } from '@/ui/Sheet';
import { TextField } from '@/ui/TextField';
import { Toggle } from '@/ui/Toggle';
import { Txt } from '@/ui/Txt';
import { fonts, radius, spacing } from '@/ui/tokens';

import { CategoryField } from './CategoryField';

interface CardEditorSheetProps {
  matchId: string;
  /** Card to edit, or null to create a new one. */
  card: Card | null;
  visible: boolean;
  onClose: () => void;
}

type Tab = 'library' | 'manual';

/** Mounted only while open so every opening starts from a fresh form. */
export function CardEditorSheet(props: CardEditorSheetProps) {
  return props.visible ? <CardEditorContent {...props} /> : null;
}

function CardEditorContent({ matchId, card, onClose }: CardEditorSheetProps) {
  const p = usePalette();
  const library = useLibraryStore();
  const addCard = useMatchStore((s) => s.addCard);
  const updateCard = useMatchStore((s) => s.updateCard);
  const defaultDuration = useSettingsStore((s) => s.settings.defaultThemeDurationSec);

  const [tab, setTab] = useState<Tab>(card ? 'manual' : 'library');
  const [draft, setDraft] = useState<CardDraft>(() => (card ? { ...card } : defaultCardDraft(defaultDuration)));
  const [sourceThemeId, setSourceThemeId] = useState<string | null>(card?.sourceThemeId ?? null);
  const [query, setQuery] = useState('');
  const [saveCustomCategory, setSaveCustomCategory] = useState(false);
  const [saveToLibrary, setSaveToLibrary] = useState(false);

  const patch = (change: Partial<CardDraft>) => setDraft((d) => ({ ...d, ...change }));

  const filtered = useMemo(
    () =>
      library.themes
        .filter((th) => matchesQuery(th.title, query))
        .sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.title.localeCompare(b.title, 'fr')),
    [library.themes, query],
  );

  const applyTheme = (theme: ImproTheme) => {
    setDraft(draftFromTheme(theme));
    setSourceThemeId(theme.id);
    setSaveToLibrary(false);
    setTab('manual');
  };

  const customEmpty = draft.category.kind === 'custom' && !draft.category.name.trim();
  const canSave = draft.theme.trim().length > 0 && !customEmpty;

  const save = () => {
    let category = draft.category;
    if (category.kind === 'custom') {
      const name = category.name.trim();
      category = saveCustomCategory ? { kind: 'library', id: library.addCategory(name) } : { kind: 'custom', name };
    }
    const final: CardDraft = { ...draft, category };
    let themeId = sourceThemeId;
    if (saveToLibrary && !card) {
      themeId = library.addTheme({
        title: final.theme,
        nature: final.nature,
        categoryId: category.kind === 'library' ? category.id : FREE_CATEGORY_ID,
        familyId: null,
        players: final.players,
        durationSec: final.durationSec,
        icon: null,
      });
    }
    if (card) {
      updateCard(matchId, card.id, final);
    } else {
      addCard(matchId, final, themeId);
      if (themeId) library.markUsed(themeId);
    }
    onClose();
  };

  return (
    <Sheet
      visible
      onClose={onClose}
      title={card ? t.cardEditor.editTitle : t.cardEditor.newTitle}
      footer={
        tab === 'manual' ? (
          <Button label={card ? t.cardEditor.save : t.cardEditor.add} onPress={save} disabled={!canSave} />
        ) : undefined
      }>
      <SegmentedTabs
        options={[
          { value: 'library', label: t.cardEditor.library },
          { value: 'manual', label: t.cardEditor.manual },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'library' ? (
        <>
          <Txt variant="caption" tone="secondary">
            {t.cardEditor.libraryHint}
          </Txt>
          <View style={styles.searchRow}>
            <View style={[styles.search, { backgroundColor: p.card, borderColor: p.border }]}>
              <Search size={18} color={p.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t.cardEditor.searchPlaceholder}
                placeholderTextColor={p.textMuted}
                style={[styles.searchInput, { color: p.text }]}
              />
            </View>
            <IconButton
              label={t.cardEditor.random}
              variant="tinted"
              onPress={() => {
                const unused = filtered.filter((th) => th.usedCount === 0);
                const theme = pickRandom(unused.length > 0 ? unused : filtered);
                if (theme) applyTheme(theme);
              }}>
              <Shuffle size={20} color={p.primaryDark} />
            </IconButton>
          </View>
          {filtered.length === 0 ? (
            <EmptyState emoji="🔍" title={t.cardEditor.empty} />
          ) : (
            filtered.map((th) => (
              <ThemeRow
                key={th.id}
                title={th.title}
                nature={th.nature}
                players={th.players}
                durationSec={th.durationSec}
                icon={th.icon}
                fallbackIcon={library.categories.find((c) => c.id === th.categoryId)?.icon}
                caption={library.categories.find((c) => c.id === th.categoryId)?.name}
                favorite={th.favorite}
                selected={sourceThemeId === th.id}
                onPress={() => applyTheme(th)}
              />
            ))
          )}
        </>
      ) : (
        <>
          <Txt variant="label">{t.cardEditor.theme}</Txt>
          <TextField
            large
            value={draft.theme}
            onChangeText={(theme) => {
              patch({ theme });
              setSourceThemeId(null);
            }}
            placeholder={t.cardEditor.themePlaceholder}
            maxLength={80}
            accessibilityLabel={t.cardEditor.theme}
          />
          <Txt variant="label">{t.cardEditor.type}</Txt>
          <NaturePicker value={draft.nature} onChange={(nature) => patch({ nature })} />
          <Txt variant="label">{t.cardEditor.category}</Txt>
          <CategoryField
            value={draft.category}
            onChange={(category) => patch({ category })}
            saveCustom={saveCustomCategory}
            onSaveCustomChange={setSaveCustomCategory}
          />
          <PlayersAndDuration
            players={draft.players}
            durationSec={draft.durationSec}
            onPlayers={(players) => patch({ players })}
            onDuration={(durationSec) => patch({ durationSec })}
          />
          {!card && !sourceThemeId ? (
            <Row label={t.cardEditor.saveToLibrary}>
              <Toggle value={saveToLibrary} onChange={setSaveToLibrary} label={t.cardEditor.saveToLibrary} />
            </Row>
          ) : null}
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    height: 48,
  },
  searchInput: { flex: 1, fontFamily: fonts.regular, fontSize: 15, height: '100%' },
});
