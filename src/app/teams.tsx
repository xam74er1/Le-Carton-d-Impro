import { Pencil } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { TEAM_COLORS } from '@/domain/seed';
import type { Player, Team } from '@/domain/types';
import { PlayerChips } from '@/features/teams/PlayerChips';
import { PlayerSheet } from '@/features/teams/PlayerSheet';
import { t } from '@/i18n/fr';
import { nextTeamColor, useSavedTeams, useTeamsStore } from '@/stores/teamsStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Dot } from '@/ui/Decor';
import { choose, confirm, promptText, toastWithUndo } from '@/ui/feedback';
import { IconButton } from '@/ui/IconButton';
import { Screen } from '@/ui/Screen';
import { EmptyState } from '@/ui/Section';
import { TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

/** "Mes équipes": saved teams and their players, picked from when building a match. */
export default function SavedTeamsScreen() {
  const p = usePalette();
  const teams = useSavedTeams();
  const store = useTeamsStore();
  const [playerSheet, setPlayerSheet] = useState<{ teamId: string; player: Player | null } | null>(null);

  const addTeam = async () => {
    const { color, index } = nextTeamColor(teams);
    const name = await promptText(t.teams.teamName, { initial: t.teams.colorLabels[index] });
    if (name) store.addTeam(name, color);
  };

  const editTeam = async (team: Team) => {
    const choice = await choose(team.name, [
      { value: 'rename', label: t.manage.rename },
      { value: 'color', label: t.teams.color },
      { value: 'delete', label: t.common.delete, tone: 'danger' },
      { value: 'cancel', label: t.common.cancel },
    ]);
    if (choice === 'rename') {
      const name = await promptText(t.teams.teamName, { initial: team.name });
      if (name) store.updateTeam(team.id, { name });
    }
    if (choice === 'color') {
      const color = await choose(
        t.teams.color,
        TEAM_COLORS.map((c, i) => ({ value: c, label: t.teams.colorNames[i] ?? c })),
      );
      if (color) store.updateTeam(team.id, { color });
    }
    if (choice === 'delete') {
      const ok = await confirm(t.teams.deleteConfirm, { confirmLabel: t.common.delete, cancelLabel: t.common.cancel, destructive: true });
      if (!ok) return;
      const removed = store.deleteTeam(team.id);
      if (removed) toastWithUndo(t.teams.deleted, t.common.undo, () => store.restoreTeam(removed.team, removed.index));
    }
  };

  return (
    <Screen header={<TopBar title={t.teams.myTeams} />} footer={<Button label={t.teams.addTeam} variant="secondary" onPress={addTeam} />}>
      <Txt variant="caption" tone="secondary">
        {t.teams.myTeamsHint}
      </Txt>
      {teams.length === 0 ? <EmptyState emoji="👥" title={t.teams.noTeams} /> : null}
      {teams.map((team, index) => (
        <Animated.View key={team.id} entering={FadeInDown.delay(index * 40)} layout={LinearTransition}>
          <Card style={styles.card}>
            <View style={styles.header}>
              <Dot color={team.color} size={20} />
              <Txt variant="title" style={styles.flex} numberOfLines={1}>
                {team.name}
              </Txt>
              <IconButton label={t.teams.editTeam} onPress={() => editTeam(team)}>
                <Pencil size={20} color={p.textSecondary} />
              </IconButton>
            </View>
            <PlayerChips
              team={team}
              onEdit={(player) => setPlayerSheet({ teamId: team.id, player })}
              onAdd={() => setPlayerSheet({ teamId: team.id, player: null })}
            />
          </Card>
        </Animated.View>
      ))}

      <PlayerSheet
        team={teams.find((x) => x.id === playerSheet?.teamId) ?? null}
        player={playerSheet?.player ?? null}
        onSave={(teamId, data, playerId) =>
          playerId ? store.updatePlayer(teamId, playerId, data) : store.addPlayer(teamId, data)
        }
        onDelete={store.removePlayer}
        onClose={() => setPlayerSheet(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { padding: spacing.lg, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
