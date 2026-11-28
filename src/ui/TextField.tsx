import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { usePalette } from './appearance';
import { fonts, radius, spacing } from './tokens';

export function TextField({ style, large, multiline, ...rest }: TextInputProps & { large?: boolean }) {
  const p = usePalette();
  return (
    <TextInput
      placeholderTextColor={p.textMuted}
      multiline={multiline}
      style={[
        styles.input,
        {
          backgroundColor: p.card,
          borderColor: p.border,
          color: p.text,
          fontSize: large ? 20 : 16,
          fontFamily: large ? fonts.semibold : fonts.regular,
          minHeight: multiline ? 120 : 52,
          textAlignVertical: multiline ? 'top' : 'center',
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: radius.button,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});
