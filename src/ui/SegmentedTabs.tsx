import { Pressable, StyleSheet, View } from 'react-native';

import { usePalette } from './appearance';
import { Txt } from './Txt';
import { radius, spacing } from './tokens';

interface SegmentedTabsProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** "pill" = filled segments (Règles/Gestes); "underline" = tab strip (Thèmes). */
  look?: 'pill' | 'underline';
}

export function SegmentedTabs<T extends string>({ options, value, onChange, look = 'pill' }: SegmentedTabsProps<T>) {
  const p = usePalette();
  if (look === 'underline') {
    return (
      <View style={[styles.underlineRow, { borderBottomColor: p.border }]}>
        {options.map((o) => {
          const active = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(o.value)}
              style={[styles.underlineTab, { borderBottomColor: active ? p.primary : 'transparent' }]}>
              <Txt variant="small" weight={active ? 'semibold' : 'medium'} color={active ? p.text : p.textMuted}>
                {o.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    );
  }
  return (
    <View style={[styles.pillRow, { backgroundColor: p.lavender }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={[styles.pill, active ? { backgroundColor: p.primary } : null]}>
            <Txt variant="small" weight="semibold" color={active ? p.onPrimary : p.text}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pillRow: { flexDirection: 'row', borderRadius: radius.button, padding: 4 },
  pill: { flex: 1, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  underlineRow: { flexDirection: 'row', borderBottomWidth: 1 },
  underlineTab: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
    paddingHorizontal: spacing.sm,
  },
});
