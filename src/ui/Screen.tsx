import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePalette } from './appearance';
import { sizes, spacing } from './tokens';

interface ScreenProps {
  children: ReactNode;
  /** Fixed header rendered above the scrollable content. */
  header?: ReactNode;
  /** Fixed footer (e.g. main action button). */
  footer?: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /** Apply the bottom safe-area inset (false when a tab bar handles it). */
  bottomInset?: boolean;
  contentStyle?: ViewStyle;
  background?: ReactNode;
}

/** Full-screen page with the lavender gradient background and safe areas. */
export function Screen({
  children,
  header,
  footer,
  scroll = true,
  padded = true,
  bottomInset = true,
  contentStyle,
  background,
}: ScreenProps) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const padding: ViewStyle = padded ? { paddingHorizontal: spacing.screen } : {};

  const content = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.scrollContent, padding, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[styles.fill, padding, contentStyle]}>
      <View style={[styles.inner, styles.fill]}>{children}</View>
    </View>
  );

  return (
    <View style={[styles.fill, { backgroundColor: p.backgroundMiddle }]}>
      <LinearGradient
        colors={[p.backgroundTop, p.backgroundMiddle, p.backgroundBottom]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />
      {background}
      <KeyboardAvoidingView
        style={[styles.fill, { paddingTop: insets.top }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {header}
        {content}
        {footer ? (
          <View
            style={[
              styles.footer,
              padding,
              { paddingBottom: (bottomInset ? insets.bottom : 0) + spacing.lg },
            ]}>
            <View style={styles.inner}>{footer}</View>
          </View>
        ) : bottomInset ? (
          <View style={{ height: insets.bottom }} />
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xxl, flexGrow: 1 },
  inner: { width: '100%', maxWidth: sizes.maxContent, alignSelf: 'center', gap: spacing.lg },
  footer: { paddingTop: spacing.md },
});
