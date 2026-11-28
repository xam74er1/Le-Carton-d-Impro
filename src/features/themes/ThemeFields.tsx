import { StyleSheet, View } from 'react-native';

import type { Nature } from '@/domain/types';
import { t } from '@/i18n/fr';
import { formatDuration, formatNature, formatPlayers } from '@/i18n/format';
import { usePalette } from '@/ui/appearance';
import { Card } from '@/ui/Card';
import { Chip } from '@/ui/Chip';
import { durationTypedInput, Stepper } from '@/ui/Stepper';
import { Toggle } from '@/ui/Toggle';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

export const DURATION_MIN_SEC = 15;
export const DURATION_MAX_SEC = 20 * 60;
export const DURATION_STEP_SEC = 15;

export function NaturePicker({ value, onChange }: { value: Nature; onChange: (n: Nature) => void }) {
  const p = usePalette();
  return (
    <View style={styles.wrap}>
      <Chip label={formatNature('mixed')} selected={value === 'mixed'} onPress={() => onChange('mixed')} />
      <Chip
        label={formatNature('compared')}
        selected={value === 'compared'}
        selectedColor={p.amber}
        onPress={() => onChange('compared')}
      />
    </View>
  );
}

/** Players (unlimited toggle + stepper) and duration controls shared by the editor and the on-the-fly form. */
export function PlayersAndDuration({
  players,
  durationSec,
  onPlayers,
  onDuration,
}: {
  players: number | null;
  durationSec: number;
  onPlayers: (players: number | null) => void;
  onDuration: (durationSec: number) => void;
}) {
  return (
    <View style={styles.cards}>
      <Card style={styles.column}>
        <View style={styles.row}>
          <Txt variant="label" style={styles.flex}>
            {t.themeEditor.unlimitedPlayers}
          </Txt>
          <Toggle
            value={players === null}
            onChange={(unlimited) => onPlayers(unlimited ? null : 2)}
            label={t.themeEditor.unlimitedPlayers}
          />
        </View>
        {players !== null ? (
          <View style={styles.row}>
            <Txt variant="body" tone="secondary" style={styles.flex}>
              {t.themeEditor.playersPerTeam}
            </Txt>
            <Stepper
              compact
              value={players}
              onChange={onPlayers}
              min={1}
              max={10}
              step={1}
              format={(n) => formatPlayers(n, { short: true })}
              label={t.themeEditor.playersPerTeam}
            />
          </View>
        ) : null}
      </Card>
      <Card style={styles.card}>
        <Txt variant="label" style={styles.flex}>
          {t.themeEditor.duration}
        </Txt>
        <Stepper
          compact
          value={durationSec}
          onChange={onDuration}
          min={DURATION_MIN_SEC}
          max={DURATION_MAX_SEC}
          step={DURATION_STEP_SEC}
          format={formatDuration}
          label={t.themeEditor.duration}
          typed={durationTypedInput}
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cards: { gap: spacing.md },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, paddingLeft: spacing.lg, minHeight: 68 },
  column: { padding: spacing.md, paddingLeft: spacing.lg, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44 },
  flex: { flex: 1 },
});
