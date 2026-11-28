import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { usePalette } from './appearance';
import { Txt } from './Txt';
import { sizes, spacing } from './tokens';

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.header}>
      <Txt variant="heading" accessibilityRole="header" style={styles.flex}>
        {title}
      </Txt>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <Txt variant="caption" tone="primary">
            {action}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Settings-like row: label on the left, control on the right. */
export function Row({
  label,
  hint,
  children,
  onPress,
  icon,
}: {
  label: string;
  hint?: string;
  children?: ReactNode;
  onPress?: () => void;
  icon?: ReactNode;
}) {
  const p = usePalette();
  const content = (
    <>
      {icon}
      <View style={styles.flex}>
        <Txt variant="body">{label}</Txt>
        {hint ? (
          <Txt variant="caption" tone="secondary">
            {hint}
          </Txt>
        ) : null}
      </View>
      {children}
    </>
  );
  if (!onPress) return <View style={[styles.row, { borderBottomColor: p.border }]}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, { borderBottomColor: p.border, opacity: pressed ? 0.7 : 1 }]}>
      {content}
    </Pressable>
  );
}

export function EmptyState({ emoji, title, body }: { emoji: string; title: string; body?: string }) {
  return (
    <View style={styles.empty}>
      <Txt style={styles.emoji}>{emoji}</Txt>
      <Txt variant="label" align="center">
        {title}
      </Txt>
      {body ? (
        <Txt variant="small" tone="secondary" align="center">
          {body}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  row: {
    minHeight: sizes.touch + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.sm,
  },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl * 1.5, paddingHorizontal: spacing.xl },
  emoji: { fontSize: 44, lineHeight: 54 },
});
