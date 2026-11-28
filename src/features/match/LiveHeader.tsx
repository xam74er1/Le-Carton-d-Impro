import { router } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { remainingMs } from '@/domain/timer';
import type { TimerState } from '@/domain/types';
import { t } from '@/i18n/fr';
import { formatClock } from '@/i18n/format';
import { SignsMemoButton } from '@/features/rules/SignsMemo';
import { usePalette } from '@/ui/appearance';
import { Dot } from '@/ui/Decor';
import { IconButton } from '@/ui/IconButton';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

/** "● Match en cours 38:12 ⚙" banner shown on caucus/play screens. Tapping the clock toggles the global timer. */
export function LiveHeader({ globalTimer, now, onToggleGlobal }: { globalTimer: TimerState; now: number; onToggleGlobal: () => void }) {
  const p = usePalette();
  const over = globalTimer.status === 'finished';
  const running = globalTimer.status === 'running';
  return (
    <View style={styles.bar}>
      <Dot color={running ? p.danger : p.textMuted} size={12} />
      <Txt variant="label" style={styles.flex}>
        {over ? t.pacing.globalOver : t.live.matchRunning}
      </Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={running ? t.pacing.pauseGlobal : t.pacing.startGlobal}
        onPress={onToggleGlobal}
        hitSlop={8}>
        <Txt variant="label" color={over ? p.danger : running ? p.text : p.textMuted} style={styles.clock}>
          {formatClock(remainingMs(globalTimer, now))}
        </Txt>
      </Pressable>
      <SignsMemoButton />
      <IconButton label={t.settings.title} onPress={() => router.push('/preferences')}>
        <Settings size={22} color={p.text} />
      </IconButton>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, height: 52, paddingHorizontal: spacing.xl },
  flex: { flex: 1 },
  clock: { fontVariant: ['tabular-nums'] },
});
