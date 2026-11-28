import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n/fr';
import { usePalette } from '@/ui/appearance';
import { Card } from '@/ui/Card';
import { Txt } from '@/ui/Txt';
import { radius, spacing } from '@/ui/tokens';

import type { RefereeSign } from './signs';

/** One refereeing sign: pictogram, name (+ "majeure" badge) and description. */
export function SignCard({ sign }: { sign: RefereeSign }) {
  const p = usePalette();
  return (
    <Card style={styles.sign} accessibilityLabel={sign.name}>
      <View style={styles.image}>
        <Image source={sign.image} style={StyleSheet.absoluteFill} contentFit="contain" />
      </View>
      <View style={styles.title}>
        <Txt variant="label" style={styles.name}>
          {sign.name}
        </Txt>
        {sign.major ? (
          <View style={[styles.badge, { backgroundColor: p.lavender }]}>
            <Txt variant="caption" tone="primary" weight="semibold">
              {t.rules.signMajor}
            </Txt>
          </View>
        ) : null}
      </View>
      <Txt variant="caption" tone="secondary">
        {sign.description}
      </Txt>
    </Card>
  );
}

export const signGridStyle = { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md } as const;

const styles = StyleSheet.create({
  sign: { width: '47.5%', flexGrow: 1, padding: spacing.sm + 2, gap: spacing.xs },
  image: { width: '100%', aspectRatio: 1, borderRadius: radius.tile, overflow: 'hidden', backgroundColor: '#FFFFFF' },
  title: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  name: { flexShrink: 1 },
  badge: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 1 },
});
