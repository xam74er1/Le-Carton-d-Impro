import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { usePalette } from './appearance';

interface RingTimerProps {
  /** Elapsed fraction in [0, 1]; the ring empties clockwise as time passes. */
  progress: number;
  size: number;
  stroke?: number;
  color?: string;
  children?: ReactNode;
}

/** Countdown ring drawn with react-native-svg (works natively and in the browser). */
export function RingTimer({ progress, size, stroke = 14, color, children }: RingTimerProps) {
  const p = usePalette();
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const remaining = Math.min(1, Math.max(0, 1 - progress));
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={color ?? p.gradientStart} />
            <Stop offset="1" stopColor={color ?? p.primaryDark} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={p.lavender} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ring)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - remaining)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
