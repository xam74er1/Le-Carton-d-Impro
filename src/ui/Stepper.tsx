import { useEffect, useRef } from 'react';
import { Pencil } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { t } from '@/i18n/fr';
import { parseDurationInput, parseMinutesInput } from '@/i18n/format';
import { tapFeedback } from '@/services/vibration';

import { usePalette } from './appearance';
import { promptText, toast } from './feedback';
import { Txt } from './Txt';
import { sizes, spacing } from './tokens';

/** Lets the user type the value instead of using −/+ (tap on the value). */
export interface TypedInput {
  toText: (value: number) => string;
  parse: (text: string) => number | null;
  hint?: string;
}

/** Durations stored in seconds, typed as "1:30" or minutes. */
export const durationTypedInput: TypedInput = {
  toText: (sec) => (sec % 60 === 0 ? String(sec / 60) : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`),
  parse: parseDurationInput,
  hint: t.common.durationInputHint,
};

/** Plain whole numbers (players, fouls per point…). */
export const integerTypedInput: TypedInput = {
  toText: String,
  parse: (text) => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : null),
};

/** Durations stored in minutes. */
export const minutesTypedInput: TypedInput = {
  toText: String,
  parse: parseMinutesInput,
  hint: t.common.minutesInputHint,
};

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  /** Formats the displayed value (e.g. "45 min"). */
  format: (value: number) => string;
  label: string;
  compact?: boolean;
  typed?: TypedInput;
}

/** −/+ control with a tappable value field that opens the keyboard. Long-press on −/+ repeats. */
export function Stepper({ value, onChange, min, max, step, format, label, compact, typed = integerTypedInput }: StepperProps) {
  const p = usePalette();
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  const apply = (direction: 1 | -1) => {
    const next = Math.min(max, Math.max(min, valueRef.current + direction * step));
    if (next !== valueRef.current) {
      valueRef.current = next;
      onChange(next);
      tapFeedback();
    }
  };

  const typeValue = async () => {
    const text = await promptText(label, {
      initial: typed.toText(value),
      placeholder: typed.hint,
      keyboardType: 'numbers-and-punctuation',
    });
    if (text === null) return;
    const parsed = typed.parse(text);
    if (parsed === null || parsed <= 0) {
      toast(t.common.invalidValue);
      return;
    }
    onChange(Math.min(max, Math.max(min, parsed)));
  };

  const button = (direction: 1 | -1) => {
    const disabled = direction === 1 ? value >= max : value <= min;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${direction === 1 ? t.common.plus : t.common.minus} · ${label}`}
        onPress={() => apply(direction)}
        onLongPress={() => {
          stop();
          timer.current = setInterval(() => apply(direction), 90);
        }}
        onPressOut={stop}
        disabled={disabled}
        style={({ pressed }) => [
          styles.btn,
          { backgroundColor: p.lavender, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
        ]}>
        <Txt variant="title" color={p.primaryDark}>
          {direction === 1 ? '+' : '−'}
        </Txt>
      </Pressable>
    );
  };

  return (
    <View style={styles.row}>
      {button(-1)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} : ${format(value)}`}
        accessibilityHint={t.common.typeValue}
        onPress={typeValue}
        hitSlop={6}
        style={({ pressed }) => [
          styles.field,
          compact ? styles.fieldCompact : null,
          { borderColor: p.border, backgroundColor: p.card, opacity: pressed ? 0.7 : 1 },
        ]}>
        <Txt variant={compact ? 'label' : 'title'} align="center" style={styles.value} numberOfLines={1}>
          {format(value)}
        </Txt>
        <Pencil size={compact ? 13 : 15} color={p.textMuted} />
      </Pressable>
      {button(1)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  btn: { width: sizes.touch, height: sizes.touch, borderRadius: sizes.touch / 2, alignItems: 'center', justifyContent: 'center' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: 96,
    height: sizes.touch,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: spacing.sm,
  },
  fieldCompact: { minWidth: 76 },
  value: { fontVariant: ['tabular-nums'] },
});
