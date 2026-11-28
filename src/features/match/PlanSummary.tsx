import { StyleSheet, View } from 'react-native';

import type { MatchPlan, MatchStats } from '@/domain/planning';
import { t } from '@/i18n/fr';
import { formatDuration } from '@/i18n/format';
import { usePalette } from '@/ui/appearance';
import { Card } from '@/ui/Card';
import { Txt } from '@/ui/Txt';
import { radius, spacing } from '@/ui/tokens';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Txt variant="caption" tone="secondary">
        {label}
      </Txt>
      <Txt variant="title">{value}</Txt>
    </View>
  );
}

function Count({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[styles.count, { backgroundColor: color + '24' }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Txt variant="small" weight="semibold">
        {value}
      </Txt>
      <Txt variant="caption" tone="secondary">
        {label}
      </Txt>
    </View>
  );
}

/** Statistics of the match: planned time, time left and how many cards of each type. */
export function PlanSummary({ plan, stats }: { plan: MatchPlan; stats: MatchStats }) {
  const p = usePalette();
  return (
    <Card style={styles.card}>
      <View style={styles.stats}>
        <Stat label={t.pacing.plan.planned} value={formatDuration(plan.plannedSec)} />
        <Stat label={t.pacing.plan.remaining} value={formatDuration(plan.remainingSec)} />
      </View>
      <View style={styles.counts}>
        <Count label={t.pacing.plan.mixed} value={stats.mixed} color={p.primary} />
        <Count label={t.pacing.plan.compared} value={stats.compared} color={p.amber} />
        <Count label={t.pacing.plan.free} value={stats.free} color={p.textMuted} />
      </View>
      <Txt variant="caption" tone="muted">
        {t.pacing.plan.counts(plan.doneCount, plan.todoCount)}
      </Txt>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.sm },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, gap: 1 },
  counts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  count: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: radius.pill, paddingHorizontal: spacing.sm + 2, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
