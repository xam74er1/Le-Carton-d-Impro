import { Pressable, StyleSheet, View } from 'react-native';

import type { Player, Team } from '@/domain/types';
import { t } from '@/i18n/fr';
import { usePalette } from '@/ui/appearance';
import { Txt } from '@/ui/Txt';
import { radius, spacing } from '@/ui/tokens';

/** Players as "[number] Name" chips, sorted by number, plus a "+ Joueur" chip. */
export function PlayerChips({
  team,
  onEdit,
  onAdd,
}: {
  team: Team;
  onEdit: (player: Player) => void;
  onAdd: () => void;
}) {
  const p = usePalette();
  const players = [...team.players].sort((a, b) => (a.number ?? 999) - (b.number ?? 999));
  return (
    <View style={styles.players}>
      {players.map((player) => (
        <Pressable
          key={player.id}
          accessibilityRole="button"
          accessibilityLabel={`${player.number ?? ''} ${player.name}`}
          onPress={() => onEdit(player)}
          style={[styles.player, { backgroundColor: p.lavenderLight, borderColor: p.border }]}>
          {player.number !== null ? (
            <View style={[styles.number, { backgroundColor: team.color }]}>
              <Txt variant="caption" weight="bold" color="#FFFFFF">
                {player.number}
              </Txt>
            </View>
          ) : null}
          <Txt variant="small">{player.name}</Txt>
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" onPress={onAdd} style={[styles.player, { borderColor: p.border, borderStyle: 'dashed' }]}>
        <Txt variant="small" tone="primary" weight="semibold">
          {t.teams.addPlayer}
        </Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  players: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  player: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    height: 38,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  number: { minWidth: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
});
