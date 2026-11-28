import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n/fr';

import { usePalette } from './appearance';
import { Button } from './Button';
import { useFeedbackStore, type Dialog } from './feedback';
import { cardShadow } from './styles';
import { TextField } from './TextField';
import { Txt } from './Txt';
import { radius, sizes, spacing } from './tokens';

/** Renders the global toast and dialog. Mounted once in the root layout. */
export function FeedbackHost() {
  return (
    <>
      <ToastView />
      <DialogView />
    </>
  );
}

function ToastView() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const toast = useFeedbackStore((s) => s.toast);
  const hide = useFeedbackStore((s) => s.hideToast);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(hide, toast.durationMs);
    return () => clearTimeout(id);
  }, [toast, hide]);

  if (!toast) return null;
  return (
    <View pointerEvents="box-none" style={[styles.toastLayer, { bottom: insets.bottom + 96 }]}>
      <Animated.View
        key={toast.id}
        entering={FadeInDown.duration(180)}
        exiting={FadeOutDown.duration(150)}
        style={[styles.toast, { backgroundColor: p.text }, cardShadow(p, 'strong')]}>
        <Txt variant="small" color={p.backgroundMiddle} style={styles.toastText}>
          {toast.message}
        </Txt>
        {toast.action ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              toast.action?.onPress();
              hide();
            }}
            hitSlop={8}>
            <Txt variant="small" weight="bold" color={p.amber}>
              {toast.action.label}
            </Txt>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

function DialogView() {
  const p = usePalette();
  const dialog = useFeedbackStore((s) => s.dialog);
  const close = useFeedbackStore((s) => s.closeDialog);

  const settle = (d: Dialog, value: string | null) => {
    close();
    d.resolve(value);
  };

  return (
    <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={() => {
        if (dialog) settle(dialog, null);
      }}>
      <View style={[styles.dialogLayer, { backgroundColor: p.overlay }]}>
        {dialog ? (
          <View style={[styles.dialog, { backgroundColor: p.card }, cardShadow(p, 'strong')]}>
            <Txt variant="title">{dialog.title}</Txt>
            {dialog.kind === 'choice' ? (
              <ChoiceBody dialog={dialog} onSettle={(v) => settle(dialog, v)} />
            ) : (
              <PromptBody dialog={dialog} onSettle={(v) => settle(dialog, v)} />
            )}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

function ChoiceBody({ dialog, onSettle }: { dialog: Extract<Dialog, { kind: 'choice' }>; onSettle: (v: string | null) => void }) {
  const stacked = dialog.options.length > 2 || dialog.options.some((o) => o.label.length > 14);
  // Stacked lists read top to bottom; "cancel" always ends up last.
  const options = stacked
    ? [...dialog.options.filter((o) => o.value !== 'cancel'), ...dialog.options.filter((o) => o.value === 'cancel')]
    : dialog.options;
  return (
    <>
      {dialog.message ? (
        <Txt variant="small" tone="secondary">
          {dialog.message}
        </Txt>
      ) : null}
      <View style={[styles.actions, stacked ? styles.actionsStacked : null]}>
        {options.map((o) => (
          <Button
            key={o.value}
            label={o.label}
            size="small"
            variant={o.tone === 'danger' ? 'danger' : o.tone === 'primary' ? 'primary' : 'secondary'}
            onPress={() => onSettle(o.value)}
            style={stacked ? styles.stackedButton : styles.flexButton}
          />
        ))}
      </View>
    </>
  );
}

function PromptBody({ dialog, onSettle }: { dialog: Extract<Dialog, { kind: 'prompt' }>; onSettle: (v: string | null) => void }) {
  const [value, setValue] = useState(dialog.initial ?? '');
  const submit = () => onSettle(value.trim() ? value.trim() : null);
  return (
    <>
      <TextField
        autoFocus
        value={value}
        onChangeText={setValue}
        placeholder={dialog.placeholder}
        multiline={dialog.multiline}
        keyboardType={dialog.keyboardType}
        selectTextOnFocus
        onSubmitEditing={dialog.multiline ? undefined : submit}
        returnKeyType="done"
      />
      <View style={styles.actions}>
        <Button label={t.common.cancel} size="small" variant="secondary" onPress={() => onSettle(null)} style={styles.flexButton} />
        <Button label={t.common.confirm} size="small" onPress={submit} disabled={!value.trim()} style={styles.flexButton} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  toastLayer: { position: 'absolute', left: spacing.lg, right: spacing.lg, alignItems: 'center' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.button,
    maxWidth: sizes.maxContent,
    minHeight: sizes.touch,
  },
  toastText: { flexShrink: 1 },
  dialogLayer: { flex: 1, justifyContent: 'center', padding: spacing.xxl },
  dialog: {
    borderRadius: radius.sheet,
    padding: spacing.xxl,
    gap: spacing.lg,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  actions: { flexDirection: 'row', gap: spacing.md },
  actionsStacked: { flexDirection: 'column' },
  flexButton: { flex: 1 },
  stackedButton: { alignSelf: 'stretch' },
});
