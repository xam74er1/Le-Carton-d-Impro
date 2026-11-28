import { useCallback } from 'react';

import { t } from '@/i18n/fr';
import { tapFeedback } from '@/services/vibration';
import { useMatchStore } from '@/stores/matchStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { choose, toast } from '@/ui/feedback';

/** Adds/removes fouls and applies the "N fouls = 1 point to the opponent" rule with user feedback. */
export function useFoulActions(matchId: string) {
  return useCallback(
    async (teamId: string, delta: 1 | -1) => {
      const rule = useSettingsStore.getState().settings.foulPenalty;
      const store = useMatchStore.getState();
      const result = store.changeFouls(matchId, teamId, delta, rule);
      tapFeedback();
      if (!result) return;
      const teams = store.matches.find((m) => m.id === matchId)?.teams ?? [];
      const name = (id: string) => teams.find((team) => team.id === id)?.name ?? '';

      if (result.kind === 'needsBeneficiary') {
        const toTeamId = await choose(
          t.teams.chooseBeneficiary,
          result.candidates.map((id) => ({ value: id, label: name(id) })),
        );
        if (toTeamId) {
          useMatchStore.getState().givePenalty(matchId, result.fromTeamId, toTeamId, result.atFoul);
          toast(t.teams.penaltyAwarded(name(result.fromTeamId), name(toTeamId), result.atFoul));
        }
        return;
      }
      if (result.awarded) {
        toast(t.teams.penaltyAwarded(name(result.awarded.fromTeamId), name(result.awarded.toTeamId), result.awarded.atFoul));
      } else if (result.revoked) {
        toast(t.teams.penaltyRevoked);
      }
    },
    [matchId],
  );
}
