import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createId } from '@/domain/id';
import { seedTeams, TEAM_COLORS } from '@/domain/seed';
import type { Player, Team } from '@/domain/types';

import { persistOptions } from './persist';

/** "Mes équipes": saved teams the referee picks from when building a match. */
interface TeamsState {
  teams: Team[];
  addTeam: (name: string, color?: string, players?: Player[]) => string;
  updateTeam: (id: string, patch: Partial<Pick<Team, 'name' | 'color'>>) => void;
  deleteTeam: (id: string) => { team: Team; index: number } | null;
  restoreTeam: (team: Team, index: number) => void;
  addPlayer: (teamId: string, player: Omit<Player, 'id'>) => void;
  updatePlayer: (teamId: string, playerId: string, patch: Partial<Omit<Player, 'id'>>) => void;
  removePlayer: (teamId: string, playerId: string) => void;
  reset: () => void;
}

function withPlayers(teams: Team[], teamId: string, fn: (players: Player[]) => Player[]): Team[] {
  return teams.map((team) => (team.id === teamId ? { ...team, players: fn(team.players) } : team));
}

/** First palette color not used yet by the given teams. */
export function nextTeamColor(used: { color: string }[]): { color: string; index: number } {
  const taken = new Set(used.map((x) => x.color));
  const index = Math.max(0, TEAM_COLORS.findIndex((c) => !taken.has(c)));
  return { color: TEAM_COLORS[index], index };
}

export const useTeamsStore = create<TeamsState>()(
  persist(
    (set, get) => ({
      teams: seedTeams,
      addTeam: (name, color, players = []) => {
        const id = createId();
        set((s) => ({
          teams: [...s.teams, { id, name: name.trim(), color: color ?? nextTeamColor(s.teams).color, players }],
        }));
        return id;
      },
      updateTeam: (id, patch) => set((s) => ({ teams: s.teams.map((team) => (team.id === id ? { ...team, ...patch } : team)) })),
      deleteTeam: (id) => {
        const index = get().teams.findIndex((team) => team.id === id);
        if (index < 0) return null;
        const team = get().teams[index];
        set((s) => ({ teams: s.teams.filter((x) => x.id !== id) }));
        return { team, index };
      },
      restoreTeam: (team, index) =>
        set((s) => {
          const teams = [...s.teams];
          teams.splice(Math.min(index, teams.length), 0, team);
          return { teams };
        }),
      addPlayer: (teamId, player) =>
        set((s) => ({ teams: withPlayers(s.teams, teamId, (players) => [...players, { ...player, id: createId() }]) })),
      updatePlayer: (teamId, playerId, patch) =>
        set((s) => ({
          teams: withPlayers(s.teams, teamId, (players) => players.map((p) => (p.id === playerId ? { ...p, ...patch } : p))),
        })),
      removePlayer: (teamId, playerId) =>
        set((s) => ({ teams: withPlayers(s.teams, teamId, (players) => players.filter((p) => p.id !== playerId)) })),
      reset: () => set({ teams: seedTeams }),
    }),
    persistOptions<TeamsState, Pick<TeamsState, 'teams'>>('saved-teams', (s) => ({ teams: s.teams })),
  ),
);

export const useSavedTeams = () => useTeamsStore((s) => s.teams);
