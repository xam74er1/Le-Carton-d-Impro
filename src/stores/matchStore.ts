import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createCard, moveItem, resetCardsProgress } from '@/domain/cards';
import { createId } from '@/domain/id';
import {
  awardPenalty,
  changeFouls as changeFoulsPure,
  changePoints as changePointsPure,
  type FoulChangeResult,
  type FoulPenaltyRule,
} from '@/domain/scoring';
import { addTime, createTimer, finishTimer, remainingMs, startTimer, toggleTimer } from '@/domain/timer';
import type { Card, CardDraft, Match, MatchTeam, PhaseKind, Player, TimerState } from '@/domain/types';

import { persistOptions } from './persist';

export const MAX_TEAMS = 4;

/** Editable match settings (create and edit forms). Teams without id are new. */
export interface MatchInput {
  name: string;
  durationMin: number;
  pointsEnabled: boolean;
  teams: { id?: string; name: string; color: string; sourceTeamId?: string | null; players?: Player[] }[];
}

interface MatchState {
  matches: Match[];

  createMatch: (input: MatchInput) => string;
  updateMatch: (id: string, input: MatchInput) => void;
  deleteMatch: (id: string) => { match: Match; index: number } | null;
  restoreMatch: (match: Match, index: number) => void;

  toggleGlobal: (id: string) => void;
  setGlobalTimer: (id: string, timer: TimerState) => void;
  /** Back to the start of the match: global timer reset, running phase stopped, every card to play again. Scores are kept. */
  resetProgress: (id: string) => void;
  adjustGlobal: (id: string, deltaMs: number) => void;

  addCard: (id: string, draft: CardDraft, sourceThemeId?: string | null) => string;
  updateCard: (id: string, cardId: string, draft: CardDraft) => void;
  deleteCard: (id: string, cardId: string) => { card: Card; index: number } | null;
  restoreCard: (id: string, card: Card, index: number) => void;
  moveCard: (id: string, from: number, to: number) => void;

  startPhase: (id: string, cardId: string, kind: PhaseKind, durationSec: number) => void;
  togglePhase: (id: string) => void;
  adjustPhase: (id: string, deltaMs: number) => void;
  /** Sets the remaining time of the running phase (typed by the referee). */
  setPhaseRemaining: (id: string, remainingMs: number) => void;
  setPhaseTimer: (id: string, timer: TimerState) => void;
  /** Ends the play phase: the card is marked done with its played duration. */
  finishPlay: (id: string) => void;
  /** Stops a phase without completing the card (back to "todo"). */
  abortPhase: (id: string) => void;

  changeFouls: (id: string, teamId: string, delta: 1 | -1, rule: FoulPenaltyRule) => FoulChangeResult<MatchTeam> | null;
  givePenalty: (id: string, fromTeamId: string, toTeamId: string, atFoul: number) => void;
  changePoints: (id: string, teamId: string, delta: number) => void;

  updateTeam: (id: string, teamId: string, patch: Partial<Pick<MatchTeam, 'name' | 'color'>>) => void;
  addPlayer: (id: string, teamId: string, player: Omit<Player, 'id'>) => void;
  updatePlayer: (id: string, teamId: string, playerId: string, patch: Partial<Omit<Player, 'id'>>) => void;
  removePlayer: (id: string, teamId: string, playerId: string) => void;
}

type Patch = (match: Match) => Partial<Match>;

/** Applies a patch to one match and bumps its update time. */
function patchMatch(state: MatchState, id: string, fn: Patch): Partial<MatchState> {
  const index = state.matches.findIndex((m) => m.id === id);
  if (index < 0) return {};
  const match = state.matches[index];
  const patch = fn(match);
  if (Object.keys(patch).length === 0) return {};
  const matches = [...state.matches];
  matches[index] = { ...match, ...patch, updatedAt: Date.now() };
  return { matches };
}

function updateCardIn(cards: Card[], cardId: string, patch: Partial<Card>): Card[] {
  return cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c));
}

function updateTeamIn(teams: MatchTeam[], teamId: string, fn: (t: MatchTeam) => MatchTeam): MatchTeam[] {
  return teams.map((t) => (t.id === teamId ? fn(t) : t));
}

/** Keeps score and roster of teams that still exist, creates the new ones. */
function mergeTeams(current: MatchTeam[], input: MatchInput['teams']): MatchTeam[] {
  return input.slice(0, MAX_TEAMS).map((t) => {
    const existing = t.id ? current.find((c) => c.id === t.id) : undefined;
    return existing
      ? { ...existing, name: t.name.trim(), color: t.color }
      : {
          id: createId(),
          name: t.name.trim(),
          color: t.color,
          players: (t.players ?? []).map((p) => ({ ...p, id: createId() })),
          sourceTeamId: t.sourceTeamId ?? null,
          fouls: 0,
          points: 0,
        };
  });
}

export const useMatchStore = create<MatchState>()(
  persist(
    (set, get) => ({
      matches: [],

      createMatch: (input) => {
        const now = Date.now();
        const match: Match = {
          id: createId(),
          name: input.name.trim(),
          createdAt: now,
          updatedAt: now,
          durationMin: input.durationMin,
          globalTimer: createTimer(input.durationMin * 60),
          pointsEnabled: input.pointsEnabled,
          teams: mergeTeams([], input.teams),
          penalties: [],
          cards: [],
          currentCardId: null,
          phase: null,
        };
        set((s) => ({ matches: [match, ...s.matches] }));
        return match.id;
      },
      updateMatch: (id, input) =>
        set((s) =>
          patchMatch(s, id, (m) => {
            const teams = mergeTeams(m.teams, input.teams);
            const teamIds = new Set(teams.map((t) => t.id));
            // A changed duration resets an untouched timer, or shifts a started one.
            const deltaSec = (input.durationMin - m.durationMin) * 60;
            const globalTimer =
              m.globalTimer.status === 'idle'
                ? createTimer(input.durationMin * 60)
                : { ...addTime(m.globalTimer, deltaSec * 1000, Date.now()), durationSec: input.durationMin * 60 };
            return {
              name: input.name.trim(),
              durationMin: input.durationMin,
              pointsEnabled: input.pointsEnabled,
              teams,
              penalties: m.penalties.filter((p) => teamIds.has(p.fromTeamId) && teamIds.has(p.toTeamId)),
              globalTimer,
            };
          }),
        ),
      deleteMatch: (id) => {
        const index = get().matches.findIndex((m) => m.id === id);
        if (index < 0) return null;
        const match = get().matches[index];
        set((s) => ({ matches: s.matches.filter((m) => m.id !== id) }));
        return { match, index };
      },
      restoreMatch: (match, index) =>
        set((s) => {
          const matches = [...s.matches];
          matches.splice(Math.min(index, matches.length), 0, match);
          return { matches };
        }),

      toggleGlobal: (id) => set((s) => patchMatch(s, id, (m) => ({ globalTimer: toggleTimer(m.globalTimer, Date.now()) }))),
      resetProgress: (id) =>
        set((s) =>
          patchMatch(s, id, (m) => ({
            globalTimer: createTimer(m.globalTimer.durationSec),
            cards: resetCardsProgress(m.cards),
            phase: null,
            currentCardId: null,
          })),
        ),
      setGlobalTimer: (id, timer) => set((s) => patchMatch(s, id, () => ({ globalTimer: timer }))),
      adjustGlobal: (id, deltaMs) =>
        set((s) =>
          patchMatch(s, id, (m) => {
            const timer = addTime(m.globalTimer, deltaMs, Date.now());
            // A finished global timer given time back becomes paused again.
            return { globalTimer: timer.status === 'finished' && timer.remainingMs > 0 ? { ...timer, status: 'paused' } : timer };
          }),
        ),

      addCard: (id, draft, sourceThemeId = null) => {
        const card = createCard(draft, sourceThemeId);
        set((s) => patchMatch(s, id, (m) => ({ cards: [...m.cards, card] })));
        return card.id;
      },
      updateCard: (id, cardId, draft) =>
        set((s) => patchMatch(s, id, (m) => ({ cards: updateCardIn(m.cards, cardId, { ...draft, theme: draft.theme.trim() }) }))),
      deleteCard: (id, cardId) => {
        const match = get().matches.find((m) => m.id === id);
        const index = match?.cards.findIndex((c) => c.id === cardId) ?? -1;
        if (!match || index < 0) return null;
        const card = match.cards[index];
        set((s) =>
          patchMatch(s, id, (m) => ({
            cards: m.cards.filter((c) => c.id !== cardId),
            phase: m.phase?.cardId === cardId ? null : m.phase,
            currentCardId: m.currentCardId === cardId ? null : m.currentCardId,
          })),
        );
        return { card, index };
      },
      restoreCard: (id, card, index) =>
        set((s) =>
          patchMatch(s, id, (m) => {
            const cards = [...m.cards];
            cards.splice(Math.min(index, cards.length), 0, card);
            return { cards };
          }),
        ),
      moveCard: (id, from, to) => set((s) => patchMatch(s, id, (m) => ({ cards: moveItem(m.cards, from, to) }))),

      startPhase: (id, cardId, kind, durationSec) =>
        set((s) =>
          patchMatch(s, id, (m) => ({
            currentCardId: cardId,
            phase: { cardId, kind, timer: startTimer(createTimer(durationSec), Date.now()) },
            cards: updateCardIn(m.cards, cardId, { status: kind === 'caucus' ? 'caucus' : 'playing' }),
          })),
        ),
      togglePhase: (id) =>
        set((s) =>
          patchMatch(s, id, (m) => (m.phase ? { phase: { ...m.phase, timer: toggleTimer(m.phase.timer, Date.now()) } } : {})),
        ),
      adjustPhase: (id, deltaMs) =>
        set((s) =>
          patchMatch(s, id, (m) =>
            m.phase ? { phase: { ...m.phase, timer: addTime(m.phase.timer, deltaMs, Date.now()) } } : {},
          ),
        ),
      setPhaseRemaining: (id, ms) =>
        set((s) =>
          patchMatch(s, id, (m) => {
            if (!m.phase) return {};
            const now = Date.now();
            return { phase: { ...m.phase, timer: addTime(m.phase.timer, ms - remainingMs(m.phase.timer, now), now) } };
          }),
        ),
      setPhaseTimer: (id, timer) => set((s) => patchMatch(s, id, (m) => (m.phase ? { phase: { ...m.phase, timer } } : {}))),
      finishPlay: (id) =>
        set((s) =>
          patchMatch(s, id, (m) => {
            if (!m.phase) return {};
            const timer = finishTimer(m.phase.timer, Date.now());
            const playedDurationSec =
              m.phase.kind === 'play' ? Math.round(timer.durationSec - timer.remainingMs / 1000) : undefined;
            return { phase: null, cards: updateCardIn(m.cards, m.phase.cardId, { status: 'done', playedDurationSec }) };
          }),
        ),
      abortPhase: (id) =>
        set((s) =>
          patchMatch(s, id, (m) =>
            m.phase ? { phase: null, cards: updateCardIn(m.cards, m.phase.cardId, { status: 'todo' }) } : {},
          ),
        ),

      changeFouls: (id, teamId, delta, rule) => {
        const match = get().matches.find((m) => m.id === id);
        if (!match) return null;
        const result = changeFoulsPure({ teams: match.teams, penalties: match.penalties }, teamId, delta, rule, match.pointsEnabled);
        set((s) => patchMatch(s, id, () => result.state));
        return result;
      },
      givePenalty: (id, fromTeamId, toTeamId, atFoul) =>
        set((s) => patchMatch(s, id, (m) => ({ penalties: [...m.penalties, awardPenalty(fromTeamId, toTeamId, atFoul)] }))),
      changePoints: (id, teamId, delta) =>
        set((s) => patchMatch(s, id, (m) => ({ teams: changePointsPure(m.teams, teamId, delta) }))),

      updateTeam: (id, teamId, patch) =>
        set((s) => patchMatch(s, id, (m) => ({ teams: updateTeamIn(m.teams, teamId, (t) => ({ ...t, ...patch })) }))),
      addPlayer: (id, teamId, player) =>
        set((s) =>
          patchMatch(s, id, (m) => ({
            teams: updateTeamIn(m.teams, teamId, (t) => ({ ...t, players: [...t.players, { ...player, id: createId() }] })),
          })),
        ),
      updatePlayer: (id, teamId, playerId, patch) =>
        set((s) =>
          patchMatch(s, id, (m) => ({
            teams: updateTeamIn(m.teams, teamId, (t) => ({
              ...t,
              players: t.players.map((p) => (p.id === playerId ? { ...p, ...patch } : p)),
            })),
          })),
        ),
      removePlayer: (id, teamId, playerId) =>
        set((s) =>
          patchMatch(s, id, (m) => ({
            teams: updateTeamIn(m.teams, teamId, (t) => ({ ...t, players: t.players.filter((p) => p.id !== playerId) })),
          })),
        ),
    }),
    {
      ...persistOptions<MatchState, Pick<MatchState, 'matches'>>('matches', (s) => ({ matches: s.matches })),
    },
  ),
);

export const useMatches = () => useMatchStore((s) => s.matches);
export const useMatchById = (id: string | undefined) => useMatchStore((s) => s.matches.find((m) => m.id === id));
