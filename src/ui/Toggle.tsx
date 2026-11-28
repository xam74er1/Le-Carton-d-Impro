import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { usePalette } from './appearance';

interface ToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}

/** 52×30 switch from the mockups (lavender off, violet on). */
export function Toggle({ value, onChange, label, disabled }: ToggleProps) {
  const p = usePalette();
  const offset = useSharedValue(value ? 22 : 0);
  useEffect(() => {
    offset.value = withTiming(value ? 22 : 0, { duration: 160 });
  }, [value, offset]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      onPress={() => onChange(!value)}
      disabled={disabled}
      hitSlop={8}
      style={[styles.track, { backgroundColor: value ? p.primary : p.toggleOff, opacity: disabled ? 0.4 : 1 }]}>
      <Animated.View style={[styles.knob, knob]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 52, height: 30, borderRadius: 15, padding: 3 },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF' },
});
