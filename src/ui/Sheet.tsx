import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n/fr';

import { usePalette } from './appearance';
import { IconButton } from './IconButton';
import { Txt } from './Txt';
import { radius, sizes, spacing } from './tokens';

interface SheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Let the content scroll (long lists). */
  scroll?: boolean;
  /** Fraction of the screen height the sheet may use. */
  maxHeight?: `${number}%`;
}

/** Bottom sheet built on Modal: works the same on Android and in the browser preview. */
export function Sheet({ visible, onClose, title, children, footer, scroll = true, maxHeight = '88%' }: SheetProps) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: p.overlay }]}
          onPress={onClose}
          accessibilityLabel={t.common.close}
        />
        <View style={styles.spacer} pointerEvents="none" />
        <View
          style={[
            styles.sheet,
            { backgroundColor: p.backgroundMiddle, maxHeight, paddingBottom: insets.bottom + spacing.lg },
          ]}>
          <View style={[styles.handle, { backgroundColor: p.border }]} />
          {title ? (
            <View style={styles.header}>
              <Txt variant="title" style={styles.title} numberOfLines={2}>
                {title}
              </Txt>
              <IconButton label={t.common.close} onPress={onClose} variant="tinted" size={40}>
                <X size={20} color={p.text} />
              </IconButton>
            </View>
          ) : null}
          {scroll ? (
            <ScrollView
              style={styles.body}
              contentContainerStyle={styles.bodyContent}
              keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.body, styles.bodyContent]}>{children}</View>
          )}
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  spacer: { flex: 1 },
  sheet: {
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: spacing.sm,
    width: '100%',
    maxWidth: sizes.maxContent + 40,
    alignSelf: 'center',
  },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: spacing.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  title: { flex: 1 },
  body: { flexGrow: 0 },
  bodyContent: { paddingHorizontal: spacing.screen, gap: spacing.md, paddingBottom: spacing.md },
  footer: { paddingHorizontal: spacing.screen, paddingTop: spacing.sm },
});
