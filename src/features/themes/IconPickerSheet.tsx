import { ImagePlus } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { IconRef, VectorIconName } from '@/domain/types';
import { t } from '@/i18n/fr';
import { pickImage } from '@/services/files';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { toast } from '@/ui/feedback';
import { IconView, VECTOR_ICONS } from '@/ui/IconView';
import { SegmentedTabs } from '@/ui/SegmentedTabs';
import { Sheet } from '@/ui/Sheet';
import { TextField } from '@/ui/TextField';
import { radius, spacing } from '@/ui/tokens';

/** Curated colorful emojis for impro themes and categories. */
export const EMOJI_CHOICES = [
  '🎭', '🤖', '🤠', '👽', '🚀', '❤️', '💘', '⚽', '🏆', '🐉', '🧙', '👻', '🧛', '🧟', '🦸', '🕵️',
  '👨‍🍳', '🍕', '🎂', '🍷', '🐾', '🐶', '🐱', '🦁', '🐸', '🌳', '🌊', '🏔️', '🏙️', '🏠', '🏫', '🏥',
  '💼', '✈️', '🚂', '🚗', '⛵', '🏝️', '🎤', '🎸', '🎬', '📺', '📚', '🔬', '💰', '👑', '⚔️', '🏰',
  '🎪', '🎃', '🎄', '🌙', '☀️', '⚡', '🔥', '❄️', '💡', '🧊', '📦', '🧬', '👶', '👴', '💒', '⭐',
];

type Tab = 'emoji' | 'vector' | 'photo';

export function IconPickerSheet({
  visible,
  onClose,
  onPick,
  allowRemove,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (icon: IconRef | null) => void;
  allowRemove?: boolean;
}) {
  const p = usePalette();
  const [tab, setTab] = useState<Tab>('emoji');
  const [typed, setTyped] = useState('');

  const pick = (icon: IconRef | null) => {
    onPick(icon);
    onClose();
  };

  const pickPhoto = async () => {
    try {
      const uri = await pickImage('library', true);
      if (uri) pick({ kind: 'image', uri });
    } catch {
      toast(t.photos.permissionDenied);
    }
  };

  const cell = (key: string, icon: IconRef, label: string) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => pick(icon)}
      style={({ pressed }) => [styles.cell, { backgroundColor: p.lavender, opacity: pressed ? 0.6 : 1 }]}>
      <IconView icon={icon} size={30} />
    </Pressable>
  );

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={t.iconPicker.title}
      footer={allowRemove ? <Button label={t.iconPicker.remove} variant="ghost" size="small" onPress={() => pick(null)} /> : undefined}>
      <SegmentedTabs
        options={[
          { value: 'emoji', label: t.iconPicker.emoji },
          { value: 'vector', label: t.iconPicker.vector },
          { value: 'photo', label: t.iconPicker.photo },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'emoji' ? (
        <>
          <View style={styles.grid}>{EMOJI_CHOICES.map((e) => cell(e, { kind: 'emoji', value: e }, e))}</View>
          <View style={styles.typed}>
            <TextField
              value={typed}
              onChangeText={setTyped}
              placeholder={t.iconPicker.typeEmoji}
              maxLength={8}
              style={styles.flex}
            />
            <Button
              label={t.iconPicker.useEmoji}
              size="small"
              disabled={!typed.trim()}
              onPress={() => pick({ kind: 'emoji', value: typed.trim() })}
            />
          </View>
        </>
      ) : null}
      {tab === 'vector' ? (
        <View style={styles.grid}>
          {(Object.keys(VECTOR_ICONS) as VectorIconName[]).map((name) => cell(name, { kind: 'vector', name }, name))}
        </View>
      ) : null}
      {tab === 'photo' ? (
        <Button
          label={t.iconPicker.pickPhoto}
          variant="secondary"
          icon={<ImagePlus size={20} color={p.primaryDark} />}
          onPress={pickPhoto}
        />
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cell: { width: 52, height: 52, borderRadius: radius.small, alignItems: 'center', justifyContent: 'center' },
  typed: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
