import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { t } from '@/i18n/fr';

import { usePalette } from './appearance';
import { IconButton } from './IconButton';
import { Txt } from './Txt';
import { sizes, spacing } from './tokens';

interface TopBarProps {
  title?: string;
  /** Defaults to router.back(); pass null to hide the back button. */
  onBack?: (() => void) | null;
  right?: ReactNode;
  left?: ReactNode;
}

export function goBackOr(fallback: string) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as never);
}

export function TopBar({ title, onBack, right, left }: TopBarProps) {
  const p = usePalette();
  const back = onBack === undefined ? () => goBackOr('/') : onBack;
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        {left ??
          (back ? (
            <IconButton label={t.common.back} onPress={back}>
              <ArrowLeft color={p.text} size={24} />
            </IconButton>
          ) : null)}
      </View>
      <Txt variant="title" align="center" numberOfLines={1} style={styles.title}>
        {title}
      </Txt>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  side: { width: sizes.touch * 2, flexDirection: 'row' },
  right: { justifyContent: 'flex-end' },
  title: { flex: 1 },
});
