/** Design tokens from maquettes/DESIGN.md. Colors are swapped per appearance; sizes are shared. */

export interface Palette {
  primary: string;
  primaryDark: string;
  gradientStart: string;
  gradientEnd: string;
  lavender: string;
  lavenderLight: string;
  border: string;
  toggleOff: string;
  amber: string;
  success: string;
  successText: string;
  danger: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  card: string;
  backgroundTop: string;
  backgroundMiddle: string;
  backgroundBottom: string;
  overlay: string;
  shadow: string;
  onPrimary: string;
  onAmber: string;
}

export const lightPalette: Palette = {
  primary: '#5B3DF5',
  primaryDark: '#4C32C8',
  gradientStart: '#7C5CFF',
  gradientEnd: '#5B3DF5',
  lavender: '#EDE9FE',
  lavenderLight: '#F1ECFF',
  border: '#E4DBFF',
  toggleOff: '#D9D0FF',
  amber: '#F59E0B',
  success: '#16A34A',
  successText: '#15803D',
  danger: '#E11D48',
  text: '#1B1740',
  textSecondary: '#5A5780',
  textMuted: '#8A86AD',
  card: '#FFFFFF',
  backgroundTop: '#F1ECFF',
  backgroundMiddle: '#FFFFFF',
  backgroundBottom: '#F6F2FF',
  overlay: 'rgba(27, 23, 64, 0.55)',
  shadow: '#5B3DF5',
  onPrimary: '#FFFFFF',
  onAmber: '#1B1740',
};

export const darkPalette: Palette = {
  ...lightPalette,
  primary: '#7C5CFF',
  primaryDark: '#A794FF',
  lavender: '#2C2463',
  lavenderLight: '#231C52',
  border: '#3A3175',
  toggleOff: '#3A3175',
  successText: '#4ADE80',
  text: '#F4F2FF',
  textSecondary: '#C3BEEB',
  textMuted: '#8A86AD',
  card: '#1F1A47',
  backgroundTop: '#17123A',
  backgroundMiddle: '#0F0C24',
  backgroundBottom: '#17123A',
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
};

export const radius = { card: 20, button: 18, tile: 18, sheet: 28, pill: 999, small: 12 } as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, screen: 20 } as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  displaySemibold: 'SpaceGrotesk_600SemiBold',
  display: 'SpaceGrotesk_700Bold',
} as const;

export const sizes = { touch: 44, button: 56, buttonLarge: 60, chip: 40, menu: 64, maxContent: 560 } as const;
