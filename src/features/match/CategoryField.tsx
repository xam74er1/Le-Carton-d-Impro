import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { CardCategory } from '@/domain/types';
import { t } from '@/i18n/fr';
import { useLibraryStore } from '@/stores/libraryStore';
import { SearchableChips } from '@/features/themes/SearchableChips';
import { Chip } from '@/ui/Chip';
import { Row } from '@/ui/Section';
import { TextField } from '@/ui/TextField';
import { Toggle } from '@/ui/Toggle';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

interface CategoryFieldProps {
  value: CardCategory;
  onChange: (value: CardCategory) => void;
  /** For a custom category: also create it in the library on save. */
  saveCustom: boolean;
  onSaveCustomChange: (value: boolean) => void;
}

/** Category picker for a card: library categories, or "Autre…" with a free-text name. */
export function CategoryField({ value, onChange, saveCustom, onSaveCustomChange }: CategoryFieldProps) {
  const categories = useLibraryStore((s) => s.categories);
  const themes = useLibraryStore((s) => s.themes);
  const isCustom = value.kind === 'custom';
  const description = value.kind === 'library' ? categories.find((c) => c.id === value.id)?.description : undefined;
  const items = useMemo(() => categories.map((c) => ({ id: c.id, name: c.name, icon: c.icon })), [categories]);
  const usage = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const th of themes) counts[th.categoryId] = (counts[th.categoryId] ?? 0) + 1;
    return counts;
  }, [themes]);
  return (
    <View style={styles.box}>
      <SearchableChips
        items={items}
        selectedId={value.kind === 'library' ? value.id : null}
        onSelect={(id) => onChange({ kind: 'library', id })}
        usage={usage}
        searchPlaceholder={t.picker.searchPlaceholder}
        extra={
          <Chip
            compact
            label={t.cardEditor.otherCategory}
            selected={isCustom}
            onPress={() => onChange({ kind: 'custom', name: isCustom ? value.name : '' })}
          />
        }
      />
      {description ? (
        <Txt variant="caption" tone="secondary">
          {description}
        </Txt>
      ) : null}
      {isCustom ? (
        <>
          <TextField
            value={value.name}
            onChangeText={(name) => onChange({ kind: 'custom', name })}
            placeholder={t.cardEditor.customCategoryPlaceholder}
            maxLength={40}
            accessibilityLabel={t.cardEditor.category}
          />
          <Row label={t.cardEditor.saveCategory}>
            <Toggle value={saveCustom} onChange={onSaveCustomChange} label={t.cardEditor.saveCategory} />
          </Row>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.sm },
});
