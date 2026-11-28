import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type ViewStyle } from 'react-native';

import { usePalette } from './appearance';
import { radius, sizes } from './tokens';

interface IconButtonProps {
  label: string;
  onPress?: () => void;
  onLongPress?: () => void;
  children: ReactNode;
  variant?: 'plain' | 'tinted' | 'primary' | 'outline';
  size?: number;
  disabled?: boolean;
  style?: ViewStyle;
}

/** Square/round touch target (≥ 44 px) wrapping an icon. */
export function IconButton({
  label,
  onPress,
  onLongPress,
  children,
  variant = 'plain',
  size = sizes.touch,
  disabled,
  style,
}: IconButtonProps) {
  const p = usePalette();
  const background = {
    plain: 'transparent',
    tinted: p.lavender,
    primary: p.primary,
    outline: p.card,
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: variant === 'plain' ? radius.small : size / 2,
          backgroundColor: background,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: p.border,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
        style,
      ]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});
