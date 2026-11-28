import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { usePalette } from './appearance';
import { cardShadow } from './styles';
import { Txt } from './Txt';
import { radius, sizes, spacing } from './tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'amber' | 'success' | 'outline' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  onLongPress?: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function Button({
  label,
  onPress,
  onLongPress,
  variant = 'primary',
  icon,
  size = 'medium',
  disabled,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const p = usePalette();
  const height = size === 'large' ? sizes.buttonLarge : size === 'small' ? sizes.touch : sizes.button;
  const textColor = {
    primary: p.onPrimary,
    secondary: p.primaryDark,
    amber: p.onAmber,
    success: '#FFFFFF',
    outline: p.text,
    ghost: p.primaryDark,
    danger: '#FFFFFF',
  }[variant];
  const background = {
    primary: 'transparent',
    secondary: p.lavender,
    amber: p.amber,
    success: p.success,
    outline: p.card,
    ghost: 'transparent',
    danger: p.danger,
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          backgroundColor: background,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: p.border,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        variant === 'primary' && !disabled ? cardShadow(p, 'strong') : null,
        style,
      ]}>
      {variant === 'primary' ? (
        <LinearGradient
          colors={[p.gradientStart, p.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radius.button }]}
        />
      ) : null}
      <View style={styles.content}>
        {icon}
        <Txt
          variant="label"
          color={textColor}
          style={{ fontSize: size === 'large' ? 18 : size === 'small' ? 14 : 17 }}
          numberOfLines={1}>
          {label}
        </Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.button,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 2 },
});
