import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FREE_CATEGORY_ID } from '@/domain/seed';
import { parseThemeList } from '@/domain/search';
import { t } from '@/i18n/fr';
import { sortedByOrder, useLibraryStore } from '@/stores/libraryStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { toast } from '@/ui/feedback';
import { Sheet } from '@/ui/Sheet';
import { TextField } from '@/ui/TextField';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

/** "Coller une liste": bulk-adds one theme per pasted line. */
interface QuickAddSheetProps {
  visible: boolean;
  onClose: () => void;
  initialCategoryId?: string;
  initialFamilyId?: string | null;
}

/** Mounted only while open so every opening starts from a fresh form. */
export function QuickAddSheet(props: QuickAddSheetProps) {
  return props.visible ? <QuickAddSheetContent {...props} /> : null;
}

function QuickAddSheetContent({ onClose, initialCategoryId, initialFamilyId }: QuickAddSheetProps) {
  const categories = sortedByOrder(useLibraryStore((s) => s.categories));
  const families = sortedByOrder(useLibraryStore((s) => s.families));
  const addThemes = useLibraryStore((s) => s.addThemes);
  const defaultDuration = useSettingsStore((s) => s.settings.defaultThemeDurationSec);
  const [text, setText] = useState('');
  const [categoryId, setCategoryId] = useState(initialCategoryId ?? FREE_CATEGORY_ID);
  const [familyId, setFamilyId] = useState<string | null>(initialFamilyId ?? null);

  const titles = parseThemeList(text);

  const submit = () => {
    const count = addThemes(titles, {
      nature: 'mixed',
      categoryId,
      familyId,
      players: null,
      durationSec: defaultDuration,
      icon: null,
    });
    toast(t.library.quickAddDone(count));
    onClose();
  };

  return (
    <Sheet
      visible
      onClose={onClose}
      title={t.library.quickAddTitle}
      footer={<Button label={`${t.common.add} (${titles.length})`} onPress={submit} disabled={titles.length === 0} />}>
      <Txt variant="small" tone="secondary">
        {t.library.quickAddHint}
      </Txt>
      <TextField multiline value={text} onChangeText={setText} placeholder={t.library.quickAddPlaceholder} />
      <Txt variant="label">{t.themeEditor.category}</Txt>
      <View style={styles.wrap}>
        {categories.map((c) => (
          <Chip compact key={c.id} label={c.name} selected={categoryId === c.id} onPress={() => setCategoryId(c.id)} />
        ))}
      </View>
      <Txt variant="label">{t.themeEditor.family}</Txt>
      <View style={styles.wrap}>
        <Chip compact label={t.common.none} selected={familyId === null} onPress={() => setFamilyId(null)} />
        {families.map((s) => (
          <Chip compact key={s.id} label={s.name} selected={familyId === s.id} onPress={() => setFamilyId(s.id)} />
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
