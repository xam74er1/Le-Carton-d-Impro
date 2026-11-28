import { Star } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { IconRef, Nature } from '@/domain/types';
import { t } from '@/i18n/fr';
import { formatThemeMeta } from '@/i18n/format';
import { usePalette } from '@/ui/appearance';
import { Card } from '@/ui/Card';
import { IconView } from '@/ui/IconView';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

interface ThemeRowProps {
  title: string;
  nature: Nature;
  players: number | null;
  durationSec: number;
  icon: IconRef | null;
  fallbackIcon?: IconRef;
  selected?: boolean;
  favorite?: boolean;
  onToggleFavorite?: () => void;
  onPress?: () => void;
  onLongPress?: () => void;
  right?: ReactNode;
  caption?: string;
}

export function ThemeRow({
  title,
  nature,
  players,
  durationSec,
  icon,
  fallbackIcon,
  selected,
  favorite,
  onToggleFavorite,
  onPress,
  onLongPress,
  right,
  caption,
}: ThemeRowProps) {
  const p = usePalette();
  return (
    <Card style={styles.row} selected={selected} onPress={onPress} onLongPress={onLongPress} accessibilityLabel={title}>
      <IconView icon={icon ?? fallbackIcon} size={28} tile />
      <View style={styles.text}>
        {caption ? (
          <Txt variant="caption" tone="primary">
            {caption}
          </Txt>
        ) : null}
        <Txt variant="label" numberOfLines={2}>
          {title}
        </Txt>
        <Txt variant="caption" tone="secondary">
          {formatThemeMeta({ nature, players, durationSec })}
        </Txt>
      </View>
      {onToggleFavorite ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.library.favorite}
          accessibilityState={{ selected: !!favorite }}
          onPress={onToggleFavorite}
          hitSlop={10}
          style={styles.star}>
          <Star size={22} color={favorite ? p.amber : p.textMuted} fill={favorite ? p.amber : 'transparent'} />
        </Pressable>
      ) : null}
      {right}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md + 2, paddingVertical: spacing.sm + 2, minHeight: 64 },
  text: { flex: 1, gap: 1 },
  star: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
