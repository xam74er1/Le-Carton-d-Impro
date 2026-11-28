import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { usePalette } from './appearance';
import { Txt } from './Txt';
import { radius, sizes, spacing } from './tokens';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  icon?: ReactNode;
  accessibilityLabel?: string;
  /** Custom selected background (e.g. amber for "Comparé"). */
  selectedColor?: string;
  compact?: boolean;
}

export function Chip({ label, selected, onPress, onLongPress, icon, accessibilityLabel, selectedColor, compact }: ChipProps) {
  const p = usePalette();
  const bg = selected ? (selectedColor ?? p.primary) : p.card;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.chip,
        {
          height: compact ? 34 : sizes.chip,
          backgroundColor: bg,
          borderColor: selected ? bg : p.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}>
      {icon}
      <Txt
        variant="small"
        weight={selected ? 'semibold' : 'medium'}
        color={selected ? (selectedColor === p.amber ? p.onAmber : p.onPrimary) : p.text}
        numberOfLines={1}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
});
