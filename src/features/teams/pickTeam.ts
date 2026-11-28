import type { Player } from '@/domain/types';
import { t } from '@/i18n/fr';
import { nextTeamColor, useTeamsStore } from '@/stores/teamsStore';
import { choose, promptText } from '@/ui/feedback';

export interface PickedTeam {
  name: string;
  color: string;
  sourceTeamId: string | null;
  players: Player[];
}

/**
 * Asks which team to add to a match: one of "Mes équipes" not already used, or a
 * new team created on the fly (kept for this match only, or also saved to the list).
 */
export async function pickTeamForMatch(current: { color: string; sourceTeamId?: string | null }[]): Promise<PickedTeam | null> {
  const store = useTeamsStore.getState();
  const used = new Set(current.map((team) => team.sourceTeamId).filter(Boolean));
  const available = store.teams.filter((team) => !used.has(team.id));
  const choice = await choose(t.matchEditor.pickTeam, [
    ...available.map((team) => ({ value: team.id, label: team.name })),
    { value: 'new', label: t.matchEditor.createTeam, tone: 'primary' as const },
    { value: 'cancel', label: t.common.cancel },
  ]);
  if (!choice || choice === 'cancel') return null;

  if (choice !== 'new') {
    const team = available.find((x) => x.id === choice);
    return team ? { name: team.name, color: team.color, sourceTeamId: team.id, players: team.players } : null;
  }

  const { color, index } = nextTeamColor(current);
  const name = await promptText(t.teams.teamName, { initial: t.teams.colorLabels[index] });
  if (!name) return null;
  const scope = await choose(t.matchEditor.newTeamScope, [
    { value: 'match', label: t.matchEditor.thisMatchOnly },
    { value: 'save', label: t.matchEditor.alsoSave, tone: 'primary' },
  ]);
  if (!scope) return null;
  const sourceTeamId = scope === 'save' ? store.addTeam(name, color) : null;
  return { name: name.trim(), color, sourceTeamId, players: [] };
}
