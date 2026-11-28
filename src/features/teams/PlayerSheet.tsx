import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Player, Team } from '@/domain/types';
import { t } from '@/i18n/fr';
import { Button } from '@/ui/Button';
import { Sheet } from '@/ui/Sheet';
import { TextField } from '@/ui/TextField';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

/** Add or edit a player (name + optional jersey number, unique per team). Works for saved and match teams. */
interface PlayerSheetProps {
  team: Team | null;
  player: Player | null;
  onSave: (teamId: string, data: Omit<Player, 'id'>, playerId: string | null) => void;
  onDelete: (teamId: string, playerId: string) => void;
  onClose: () => void;
}

/** Mounted only while open so every opening starts from a fresh form. */
export function PlayerSheet(props: PlayerSheetProps) {
  return props.team ? <PlayerSheetContent {...props} team={props.team} /> : null;
}

function PlayerSheetContent({ team, player, onSave, onDelete, onClose }: PlayerSheetProps & { team: Team }) {
  const [name, setName] = useState(player?.name ?? '');
  const [number, setNumber] = useState(player?.number != null ? String(player.number) : '');

  const parsed = number.trim() === '' ? null : Math.min(99, Math.max(0, parseInt(number, 10) || 0));
  const taken = parsed !== null && team.players.some((pl) => pl.id !== player?.id && pl.number === parsed);

  const save = () => {
    onSave(team.id, { name: name.trim(), number: parsed }, player?.id ?? null);
    onClose();
  };

  const remove = () => {
    if (player) onDelete(team.id, player.id);
    onClose();
  };

  return (
    <Sheet
      visible
      onClose={onClose}
      title={`${player ? t.teams.editPlayer : t.teams.newPlayer} · ${team.name}`}
      footer={
        <View style={styles.actions}>
          {player ? <Button label={t.common.delete} variant="outline" onPress={remove} style={styles.flex} /> : null}
          <Button label={t.common.save} onPress={save} disabled={!name.trim() || taken} style={styles.flex} />
        </View>
      }>
      <View style={styles.row}>
        <TextField
          value={number}
          onChangeText={(v) => setNumber(v.replace(/[^0-9]/g, '').slice(0, 2))}
          placeholder={t.teams.playerNumber}
          keyboardType="number-pad"
          style={styles.number}
          accessibilityLabel={t.teams.playerNumber}
        />
        <TextField
          value={name}
          onChangeText={setName}
          placeholder={t.teams.playerName}
          style={styles.flex}
          autoFocus
          accessibilityLabel={t.teams.playerName}
        />
      </View>
      {taken ? (
        <Txt variant="caption" tone="danger">
          {t.teams.numberTaken}
        </Txt>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  number: { width: 96 },
  flex: { flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.md },
});
