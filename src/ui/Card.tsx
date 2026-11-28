import type { ReactNode } from 'react';
import { Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { usePalette } from './appearance';
import { cardShadow } from './styles';
import { radius } from './tokens';

interface CardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  onLongPress?: () => void;
  accessibilityLabel?: string;
  /** Highlight with a primary border (selected / current item). */
  selected?: boolean;
  dashed?: boolean;
}

export function Card({ children, style, onPress, onLongPress, accessibilityLabel, selected, dashed }: CardProps) {
  const p = usePalette();
  const base: ViewStyle = {
    backgroundColor: dashed ? 'transparent' : p.card,
    borderRadius: radius.card,
    borderWidth: selected || dashed ? 2 : 0,
    borderColor: selected ? p.primary : p.border,
    borderStyle: dashed ? 'dashed' : 'solid',
  };
  const shadow = dashed ? null : cardShadow(p);
  if (!onPress && !onLongPress) return <View style={[base, shadow, style]}>{children}</View>;
  return (
    <Pressable
      // On web a "button" role renders <button>, which cannot contain the card's inner buttons.
      accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [base, shadow, { opacity: pressed ? 0.85 : 1 }, style]}>
      {children}
    </Pressable>
  );
}
