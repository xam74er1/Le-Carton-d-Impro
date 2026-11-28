import { router, useLocalSearchParams } from 'expo-router';
import { Timer, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { TEAM_COLORS } from '@/domain/seed';
import type { Team } from '@/domain/types';
import { t } from '@/i18n/fr';
import { formatMatchName, formatMinutes } from '@/i18n/format';
import { MAX_TEAMS, useMatchById, useMatchStore, type MatchInput } from '@/stores/matchStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useSavedTeams } from '@/stores/teamsStore';
import { pickTeamForMatch } from '@/features/teams/pickTeam';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { choose, confirm, toast } from '@/ui/feedback';
import { IconButton } from '@/ui/IconButton';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/Section';
import { minutesTypedInput, Stepper } from '@/ui/Stepper';
import { TextField } from '@/ui/TextField';
import { Toggle } from '@/ui/Toggle';
import { goBackOr, TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

type TeamInput = MatchInput['teams'][number] & { key: string };

let keyCounter = 0;
const newKey = () => `team-${++keyCounter}`;

/** A saved team copied into the match form (players included). */
function fromSaved(team: Team): TeamInput {
  return { name: team.name, color: team.color, sourceTeamId: team.id, players: team.players, key: newKey() };
}

/** Create a match (no id) or edit an existing one (?id=). */
export default function MatchEditScreen() {
  const p = usePalette();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useMatchById(id);
  const settings = useSettingsStore((s) => s.settings);
  const createMatch = useMatchStore((s) => s.createMatch);
  const updateMatch = useMatchStore((s) => s.updateMatch);
  const savedTeams = useSavedTeams();

  const [name, setName] = useState(existing?.name ?? formatMatchName(new Date()));
  const [durationMin, setDurationMin] = useState(existing?.durationMin ?? settings.defaultGlobalDurationMin);
  const [pointsEnabled, setPointsEnabled] = useState(existing?.pointsEnabled ?? settings.pointsEnabledByDefault);
  const [teams, setTeams] = useState<TeamInput[]>(() =>
    existing
      ? existing.teams.map((team) => ({ id: team.id, name: team.name, color: team.color, key: team.id }))
      : savedTeams.slice(0, 2).map(fromSaved),
  );

  const patchTeam = (key: string, patch: Partial<TeamInput>) =>
    setTeams((list) => list.map((team) => (team.key === key ? { ...team, ...patch } : team)));

  /** Picks a team from "Mes équipes", or creates one on the fly (optionally saved to the list). */
  const addTeam = async () => {
    if (teams.length >= MAX_TEAMS) {
      toast(t.teams.maxTeams);
      return;
    }
    const picked = await pickTeamForMatch(teams);
    if (picked) setTeams((list) => [...list, { ...picked, key: newKey() }]);
  };

  const removeTeam = async (team: TeamInput) => {
    if (teams.length <= 1) {
      toast(t.matchEditor.minOneTeam);
      return;
    }
    const scored = existing?.teams.find((x) => x.id === team.id);
    if (scored && (scored.fouls > 0 || scored.points > 0 || scored.players.length > 0)) {
      const ok = await confirm(t.matchEditor.removeTeamConfirm(team.name), {
        confirmLabel: t.common.delete,
        cancelLabel: t.common.cancel,
        destructive: true,
      });
      if (!ok) return;
    }
    setTeams((list) => list.filter((x) => x.key !== team.key));
  };

  const pickColor = async (team: TeamInput) => {
    const color = await choose(
      t.teams.color,
      TEAM_COLORS.map((c, i) => ({ value: c, label: t.teams.colorNames[i] ?? c })),
    );
    if (color) patchTeam(team.key, { color });
  };

  const valid = name.trim().length > 0 && teams.every((team) => team.name.trim().length > 0);

  const save = () => {
    const input: MatchInput = {
      name,
      durationMin,
      pointsEnabled,
      teams: teams.map(({ key: _key, ...team }) => team),
    };
    if (existing) {
      updateMatch(existing.id, input);
      goBackOr('/');
    } else {
      const matchId = createMatch(input);
      router.replace({ pathname: '/match/[id]', params: { id: matchId } });
    }
  };

  return (
    <Screen
      header={<TopBar title={existing ? t.matchEditor.editTitle : t.matchEditor.createTitle} />}
      footer={<Button label={existing ? t.matchEditor.save : t.matchEditor.create} onPress={save} disabled={!valid} />}>
      <SectionHeader title={t.matchEditor.name} />
      <TextField
        large
        value={name}
        onChangeText={setName}
        placeholder={t.matchEditor.namePlaceholder}
        maxLength={60}
        accessibilityLabel={t.matchEditor.name}
        selectTextOnFocus
      />

      <SectionHeader title={t.matchEditor.globalDuration} />
      <Card style={styles.durationCard}>
        <Timer color={p.text} size={26} />
        <View style={styles.flex} />
        <Stepper
          value={durationMin}
          onChange={setDurationMin}
          min={1}
          max={300}
          step={5}
          format={formatMinutes}
          label={t.matchEditor.globalDuration}
          typed={minutesTypedInput}
        />
      </Card>

      <SectionHeader title={t.matchEditor.teams} />
      {teams.map((team) => (
        <Animated.View key={team.key} entering={FadeIn} layout={LinearTransition}>
          <Card style={styles.teamRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.matchEditor.changeColor}
              onPress={() => pickColor(team)}
              hitSlop={8}
              style={[styles.colorDot, { backgroundColor: team.color, borderColor: p.card }]}
            />
            <TextField
              value={team.name}
              onChangeText={(value) => patchTeam(team.key, { name: value })}
              placeholder={t.matchEditor.teamNamePlaceholder}
              maxLength={30}
              style={styles.flex}
              accessibilityLabel={t.matchEditor.teamNamePlaceholder}
            />
            <IconButton label={t.matchEditor.removeTeam(team.name)} onPress={() => removeTeam(team)} disabled={teams.length <= 1}>
              <Trash2 size={20} color={p.danger} />
            </IconButton>
          </Card>
        </Animated.View>
      ))}
      {teams.length < MAX_TEAMS ? (
        <Button label={t.matchEditor.addTeam} variant="ghost" size="small" onPress={addTeam} />
      ) : null}

      <View style={styles.pointsRow}>
        <Txt variant="heading" style={styles.flex}>
          {t.matchEditor.optionalPoints}
        </Txt>
        <Toggle value={pointsEnabled} onChange={setPointsEnabled} label={t.matchEditor.optionalPoints} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  durationCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, paddingLeft: spacing.lg },
  teamRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm, paddingLeft: spacing.md },
  colorDot: { width: 32, height: 32, borderRadius: 16, borderWidth: 3 },
  pointsRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
});
