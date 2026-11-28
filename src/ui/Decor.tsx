import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { usePalette } from './appearance';

/** Original two-mask logo (violet tragedy-ish + amber comedy) drawn in SVG. */
export function Logo({ size = 120 }: { size?: number }) {
  const p = usePalette();
  return (
    <Svg width={size} height={size * 0.72} viewBox="0 0 120 86">
      <Defs>
        <LinearGradient id="violet" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={p.gradientStart} />
          <Stop offset="1" stopColor="#3B23B8" />
        </LinearGradient>
        <LinearGradient id="amber" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FCD34D" />
          <Stop offset="1" stopColor={p.amber} />
        </LinearGradient>
      </Defs>
      {/* Back mask (amber, smiling) */}
      <Path d="M58 14 C70 8 96 8 110 16 C112 40 104 66 84 74 C66 70 56 46 58 14 Z" fill="url(#amber)" />
      <Path d="M70 32 q5 -5 10 0" stroke="#7C2D12" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Path d="M88 30 q5 -5 10 0" stroke="#7C2D12" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Path d="M72 48 q12 12 24 -2" stroke="#7C2D12" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* Front mask (violet, playful) */}
      <Path d="M8 10 C24 2 50 2 64 10 C66 36 58 62 36 72 C16 66 6 40 8 10 Z" fill="url(#violet)" />
      <Path d="M20 30 q6 -6 12 0" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M40 28 q6 -6 12 0" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M22 46 q14 14 28 -2" stroke="#FFFFFF" strokeWidth={4.5} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

/** Soft violet/amber waves used at the bottom of the home and card screens. */
export function Waves({ height = 140 }: { height?: number }) {
  const p = usePalette();
  return (
    <View pointerEvents="none" style={[styles.waves, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 390 140" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="w1" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={p.gradientStart} stopOpacity={0.35} />
            <Stop offset="1" stopColor={p.amber} stopOpacity={0.45} />
          </LinearGradient>
          <LinearGradient id="w2" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={p.primary} stopOpacity={0.25} />
            <Stop offset="1" stopColor={p.gradientStart} stopOpacity={0.35} />
          </LinearGradient>
        </Defs>
        <Path d="M0 70 C80 30 160 110 250 70 C310 44 350 40 390 20 L390 140 L0 140 Z" fill="url(#w1)" />
        <Path d="M0 100 C90 70 170 130 270 100 C330 84 360 90 390 70 L390 140 L0 140 Z" fill="url(#w2)" />
      </Svg>
    </View>
  );
}

/** Small colored dot (team color, live indicator). */
export function Dot({ color, size = 12 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={color} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  waves: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
