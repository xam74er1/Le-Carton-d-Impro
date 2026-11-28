import { Platform, type ViewStyle } from 'react-native';

import type { Palette } from './tokens';

/** Card shadow `0 8px 24px rgba(91,61,245,.10)` adapted to each platform. */
export function cardShadow(p: Palette, strength: 'normal' | 'strong' = 'normal'): ViewStyle {
  const opacity = strength === 'strong' ? 0.3 : 0.1;
  if (Platform.OS === 'web') {
    return { boxShadow: `0 8px 24px rgba(91,61,245,${opacity})` } as ViewStyle;
  }
  return {
    shadowColor: p.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: opacity,
    shadowRadius: 24,
    elevation: strength === 'strong' ? 8 : 4,
  };
}
