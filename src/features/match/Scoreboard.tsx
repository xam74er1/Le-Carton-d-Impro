import { Minus, Plus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { totalPoints } from '@/domain/scoring';
import type { Match } from '@/domain/types';
import { t } from '@/i18n/fr';
import { tapFeedback } from '@/services/vibration';
import { useMatchStore } from '@/stores/matchStore';
import { usePalette } from '@/ui/appearance';
import { Card } from '@/ui/Card';
import { Dot } from '@/ui/Decor';
import { IconButton } from '@/ui/IconButton';
import { Txt } from '@/ui/Txt';
import { fonts, spacing } from '@/ui/tokens';

/** Compact score row with free-entry +/− per team (only when points are enabled). */
export function Scoreboard({ match }: { match: Match }) {
  const p = usePalette();
  const changePoints = useMatchStore((s) => s.changePoints);
  if (!match.pointsEnabled || match.teams.length === 0) return null;
  const change = (teamId: string, delta: number) => {
    changePoints(match.id, teamId, delta);
    tapFeedback();
  };
  return (
    <Card style={styles.card}>
      <Txt variant="caption" tone="secondary">
        {t.pacing.score}
      </Txt>
      <View style={styles.row}>
        {match.teams.map((team) => (
          <View key={team.id} style={styles.team}>
            <View style={styles.name}>
              <Dot color={team.color} size={10} />
              <Txt variant="caption" numberOfLines={1} style={styles.flex}>
                {team.name}
              </Txt>
            </View>
            <View style={styles.controls}>
              <IconButton label={`${t.teams.removePoint} · ${team.name}`} size={34} variant="tinted" onPress={() => change(team.id, -1)}>
                <Minus size={16} color={p.primaryDark} />
              </IconButton>
              <Txt style={[styles.points, { color: p.text }]}>{totalPoints(match, team.id)}</Txt>
              <IconButton label={`${t.teams.addPoint} · ${team.name}`} size={34} variant="tinted" onPress={() => change(team.id, 1)}>
                <Plus size={16} color={p.primaryDark} />
              </IconButton>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  team: { flex: 1, minWidth: 130, gap: spacing.xs },
  name: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  flex: { flex: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  points: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, minWidth: 34, textAlign: 'center' },
});
