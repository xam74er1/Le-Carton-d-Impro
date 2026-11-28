import { useLocalSearchParams } from 'expo-router';
import { Minus, Pencil, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { penaltyPointsFor, totalPoints } from '@/domain/scoring';
import { TEAM_COLORS } from '@/domain/seed';
import type { Match, MatchTeam, Player } from '@/domain/types';
import { useFoulActions } from '@/features/match/useFoulActions';
import { PlayerChips } from '@/features/teams/PlayerChips';
import { PlayerSheet } from '@/features/teams/PlayerSheet';
import { pickTeamForMatch } from '@/features/teams/pickTeam';
import { t } from '@/i18n/fr';
import { tapFeedback } from '@/services/vibration';
import { MAX_TEAMS, useMatchById, useMatchStore, type MatchInput } from '@/stores/matchStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Dot } from '@/ui/Decor';
import { choose, confirm, promptText, toast } from '@/ui/feedback';
import { IconButton } from '@/ui/IconButton';
import { Screen } from '@/ui/Screen';
import { EmptyState } from '@/ui/Section';
import { TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { fonts, radius, spacing } from '@/ui/tokens';

function Counter(props: {
  value: number;
  label: string;
  onMinus: () => void;
  onPlus: () => void;
  minusLabel: string;
  plusLabel: string;
  hint?: string;
}) {
  const p = usePalette();
  return (
    <View style={[styles.counter, { backgroundColor: p.lavenderLight }]}>
      <View style={styles.flex}>
        <Txt style={[styles.counterValue, { color: p.text }]}>{props.value}</Txt>
        <Txt variant="caption" tone="secondary">
          {props.hint ? `${props.label} · ${props.hint}` : props.label}
        </Txt>
      </View>
      <IconButton label={props.minusLabel} variant="outline" onPress={props.onMinus}>
        <Minus size={20} color={p.text} />
      </IconButton>
      <IconButton label={props.plusLabel} variant="outline" onPress={props.onPlus}>
        <Plus size={20} color={p.text} />
      </IconButton>
    </View>
  );
}

/** Team settings go through updateMatch so removals also clean penalties. */
function toInput(match: Match, teams: MatchInput['teams']): MatchInput {
  return { name: match.name, durationMin: match.durationMin, pointsEnabled: match.pointsEnabled, teams };
}

export default function MatchTeamsScreen() {
  const p = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const match = useMatchById(id);
  const store = useMatchStore();
  const changeFouls = useFoulActions(id);
  const [playerSheet, setPlayerSheet] = useState<{ team: MatchTeam; player: Player | null } | null>(null);

  if (!match) {
    return (
      <Screen header={<TopBar title={t.teams.title} />}>
        <EmptyState emoji="🎭" title={t.pacing.noMatch} />
      </Screen>
    );
  }

  const teamsInput = (): MatchInput['teams'] =>
    match.teams.map((team) => ({ id: team.id, name: team.name, color: team.color, sourceTeamId: team.sourceTeamId }));

  const editTeam = async (team: MatchTeam) => {
    const choice = await choose(team.name, [
      { value: 'rename', label: t.manage.rename },
      { value: 'color', label: t.teams.color },
      ...(match.teams.length > 1 ? [{ value: 'delete', label: t.common.delete, tone: 'danger' as const }] : []),
      { value: 'cancel', label: t.common.cancel },
    ]);
    if (choice === 'rename') {
      const name = await promptText(t.teams.teamName, { initial: team.name });
      if (name) store.updateTeam(match.id, team.id, { name });
    }
    if (choice === 'color') {
      const color = await choose(
        t.teams.color,
        TEAM_COLORS.map((c, i) => ({ value: c, label: t.teams.colorNames[i] ?? c })),
      );
      if (color) store.updateTeam(match.id, team.id, { color });
    }
    if (choice === 'delete') {
      const ok = await confirm(t.matchEditor.removeTeamConfirm(team.name), {
        confirmLabel: t.common.delete,
        cancelLabel: t.common.cancel,
        destructive: true,
      });
      if (ok) store.updateMatch(match.id, toInput(match, teamsInput().filter((x) => x.id !== team.id)));
    }
  };

  const addTeam = async () => {
    if (match.teams.length >= MAX_TEAMS) {
      toast(t.teams.maxTeams);
      return;
    }
    const picked = await pickTeamForMatch(match.teams);
    if (picked) store.updateMatch(match.id, toInput(match, [...teamsInput(), picked]));
  };

  return (
    <Screen header={<TopBar title={`${t.teams.title} · ${match.name}`} />}>
      {match.teams.map((team, index) => {
        const penalties = penaltyPointsFor(match.penalties, team.id);
        const points = totalPoints(match, team.id);
        return (
          <Animated.View key={team.id} entering={FadeInDown.delay(index * 50)} layout={LinearTransition}>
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
                onEdit={(player) => setPlayerSheet({ team, player })}
                onAdd={() => setPlayerSheet({ team, player: null })}
              />

              <Counter
                value={team.fouls}
                label={team.fouls > 1 ? t.teams.fouls : t.teams.foul}
                minusLabel={`${t.teams.removeFoul} · ${team.name}`}
                plusLabel={`${t.teams.addFoul} · ${team.name}`}
                onMinus={() => changeFouls(team.id, -1)}
                onPlus={() => changeFouls(team.id, 1)}
              />
              {match.pointsEnabled ? (
                <Counter
                  value={points}
                  label={points > 1 ? t.teams.points : t.teams.point}
                  hint={penalties > 0 ? t.teams.penaltyFrom(penalties) : undefined}
                  minusLabel={`${t.teams.removePoint} · ${team.name}`}
                  plusLabel={`${t.teams.addPoint} · ${team.name}`}
                  onMinus={() => {
                    store.changePoints(match.id, team.id, -1);
                    tapFeedback();
                  }}
                  onPlus={() => {
                    store.changePoints(match.id, team.id, 1);
                    tapFeedback();
                  }}
                />
              ) : null}
            </Card>
          </Animated.View>
        );
      })}
      {match.teams.length < MAX_TEAMS ? <Button label={t.teams.addTeam} variant="secondary" onPress={addTeam} /> : null}

      <PlayerSheet
        team={playerSheet ? (match.teams.find((x) => x.id === playerSheet.team.id) ?? null) : null}
        player={playerSheet?.player ?? null}
        onSave={(teamId, data, playerId) =>
          playerId ? store.updatePlayer(match.id, teamId, playerId, data) : store.addPlayer(match.id, teamId, data)
        }
        onDelete={(teamId, playerId) => store.removePlayer(match.id, teamId, playerId)}
        onClose={() => setPlayerSheet(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { padding: spacing.lg, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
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
  counter: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.button, padding: spacing.md },
  counterValue: { fontFamily: fonts.display, fontSize: 40, lineHeight: 46 },
});
