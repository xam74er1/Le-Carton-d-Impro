import { Text, type TextProps, type TextStyle } from 'react-native';

import { usePalette } from './appearance';
import { fonts } from './tokens';

export type TxtVariant = 'body' | 'small' | 'caption' | 'label' | 'heading' | 'title' | 'display';

const variants: Record<TxtVariant, TextStyle> = {
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  heading: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24 },
  title: { fontFamily: fonts.semibold, fontSize: 19, lineHeight: 26 },
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38 },
};

export interface TxtProps extends TextProps {
  variant?: TxtVariant;
  color?: string;
  tone?: 'default' | 'secondary' | 'muted' | 'primary' | 'danger' | 'onPrimary';
  align?: TextStyle['textAlign'];
  weight?: keyof typeof fonts;
}

export function Txt({ variant = 'body', color, tone = 'default', align, weight, style, ...rest }: TxtProps) {
  const p = usePalette();
  const toneColor = {
    default: p.text,
    secondary: p.textSecondary,
    muted: p.textMuted,
    primary: p.primaryDark,
    danger: p.danger,
    onPrimary: p.onPrimary,
  }[tone];
  return (
    <Text
      style={[
        variants[variant],
        { color: color ?? toneColor },
        align ? { textAlign: align } : null,
        weight ? { fontFamily: fonts[weight] } : null,
        style,
      ]}
      {...rest}
    />
  );
}
