import { createId } from './id';
import type { FoulPenalty } from './types';

export interface FoulPenaltyRule {
  enabled: boolean;
  foulsPerPoint: number;
}

/** Minimal team shape needed for scoring (MatchTeam satisfies it). */
export interface ScoredTeam {
  id: string;
  fouls: number;
  points: number;
}

export interface ScoreState<T extends ScoredTeam = ScoredTeam> {
  teams: T[];
  penalties: FoulPenalty[];
}

export type FoulChangeResult<T extends ScoredTeam = ScoredTeam> =
  | { kind: 'updated'; state: ScoreState<T>; awarded: FoulPenalty | null; revoked: FoulPenalty | null }
  /** More than one opponent: the UI must ask which team receives the penalty point. */
  | { kind: 'needsBeneficiary'; state: ScoreState<T>; fromTeamId: string; atFoul: number; candidates: string[] };

function updateTeam<T extends ScoredTeam>(teams: T[], teamId: string, patch: (t: T) => T): T[] {
  return teams.map((t) => (t.id === teamId ? patch(t) : t));
}

/**
 * Adds or removes one foul. With the penalty rule active (and points enabled),
 * reaching a multiple of N gives one point to the opponent; removing that foul revokes it.
 */
export function changeFouls<T extends ScoredTeam>(
  state: ScoreState<T>,
  teamId: string,
  delta: 1 | -1,
  rule: FoulPenaltyRule,
  pointsEnabled: boolean,
): FoulChangeResult<T> {
  const current = state.teams.find((t) => t.id === teamId);
  if (!current) return { kind: 'updated', state, awarded: null, revoked: null };

  const before = current.fouls;
  const after = Math.max(0, before + delta);
  if (after === before) return { kind: 'updated', state, awarded: null, revoked: null };

  const teams = updateTeam(state.teams, teamId, (t) => ({ ...t, fouls: after }));
  const ruleActive = rule.enabled && pointsEnabled && rule.foulsPerPoint > 0;

  if (delta === -1) {
    const revoked = state.penalties.find((p) => p.fromTeamId === teamId && p.atFoul === before) ?? null;
    const penalties = revoked ? state.penalties.filter((p) => p.id !== revoked.id) : state.penalties;
    return { kind: 'updated', state: { teams, penalties }, awarded: null, revoked };
  }

  if (!ruleActive || after % rule.foulsPerPoint !== 0) {
    return { kind: 'updated', state: { teams, penalties: state.penalties }, awarded: null, revoked: null };
  }

  const opponents = state.teams.filter((t) => t.id !== teamId).map((t) => t.id);
  if (opponents.length === 0) {
    return { kind: 'updated', state: { teams, penalties: state.penalties }, awarded: null, revoked: null };
  }
  if (opponents.length > 1) {
    return {
      kind: 'needsBeneficiary',
      state: { teams, penalties: state.penalties },
      fromTeamId: teamId,
      atFoul: after,
      candidates: opponents,
    };
  }
  const awarded = awardPenalty(teamId, opponents[0], after);
  return { kind: 'updated', state: { teams, penalties: [...state.penalties, awarded] }, awarded, revoked: null };
}

export function awardPenalty(fromTeamId: string, toTeamId: string, atFoul: number): FoulPenalty {
  return { id: createId(), fromTeamId, toTeamId, atFoul };
}

export function changePoints<T extends ScoredTeam>(teams: T[], teamId: string, delta: number): T[] {
  return updateTeam(teams, teamId, (t) => ({ ...t, points: Math.max(0, t.points + delta) }));
}

export function penaltyPointsFor(penalties: FoulPenalty[], teamId: string): number {
  return penalties.filter((p) => p.toTeamId === teamId).length;
}

/** Manual points plus penalty points received. */
export function totalPoints(state: ScoreState, teamId: string): number {
  const manual = state.teams.find((t) => t.id === teamId)?.points ?? 0;
  return manual + penaltyPointsFor(state.penalties, teamId);
}
