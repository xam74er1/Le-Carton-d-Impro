import { Image } from 'expo-image';
import {
  Baby,
  Bot,
  Briefcase,
  Car,
  Cat,
  Crown,
  Dog,
  Drama,
  Flame,
  Ghost,
  Heart,
  House,
  Leaf,
  Moon,
  Music,
  Plane,
  Rocket,
  School,
  Skull,
  Star,
  Sun,
  Trophy,
  Utensils,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import type { IconRef, VectorIconName } from '@/domain/types';

import { usePalette } from './appearance';

export const VECTOR_ICONS: Record<VectorIconName, LucideIcon> = {
  star: Star,
  heart: Heart,
  rocket: Rocket,
  music: Music,
  ghost: Ghost,
  crown: Crown,
  skull: Skull,
  zap: Zap,
  flame: Flame,
  leaf: Leaf,
  sun: Sun,
  moon: Moon,
  home: House,
  school: School,
  briefcase: Briefcase,
  plane: Plane,
  car: Car,
  utensils: Utensils,
  dog: Dog,
  cat: Cat,
  trophy: Trophy,
  drama: Drama,
  bot: Bot,
  baby: Baby,
};

interface IconViewProps {
  icon: IconRef | null | undefined;
  size?: number;
  color?: string;
  /** Draws the lavender rounded tile behind the icon. */
  tile?: boolean;
  style?: ViewStyle;
}

/** Renders any IconRef: emoji (colorful system emoji), lucide vector icon or a user image. */
export function IconView({ icon, size = 28, color, tile, style }: IconViewProps) {
  const p = usePalette();
  const box = tile ? Math.round(size * 1.6) : size;
  let content = null;
  if (icon?.kind === 'emoji') {
    content = (
      <Text style={{ fontSize: size * 0.9, lineHeight: size * 1.15, textAlign: 'center' }} allowFontScaling={false}>
        {icon.value}
      </Text>
    );
  } else if (icon?.kind === 'vector') {
    const Icon = VECTOR_ICONS[icon.name] ?? Star;
    content = <Icon size={size * 0.85} color={color ?? p.primary} />;
  } else if (icon?.kind === 'image') {
    content = (
      <Image
        source={{ uri: icon.uri }}
        style={{ width: box, height: box, borderRadius: tile ? 12 : size / 4 }}
        contentFit="cover"
      />
    );
  }
  return (
    <View
      style={[
        styles.box,
        { width: box, height: box },
        tile && icon?.kind !== 'image' ? { backgroundColor: p.lavender, borderRadius: 12 } : null,
        style,
      ]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
