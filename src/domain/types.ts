/**
 * Core domain model. Pure data types shared by stores, services and UI.
 * All identifiers and stored values are English; user-facing labels live in `src/i18n`.
 */

export type Nature = 'mixed' | 'compared';

export type IconRef =
  | { kind: 'emoji'; value: string }
  | { kind: 'vector'; name: VectorIconName }
  | { kind: 'image'; uri: string };

/** Subset of lucide icons offered in the icon picker. */
export type VectorIconName =
  | 'star'
  | 'heart'
  | 'rocket'
  | 'music'
  | 'ghost'
  | 'crown'
  | 'skull'
  | 'zap'
  | 'flame'
  | 'leaf'
  | 'sun'
  | 'moon'
  | 'home'
  | 'school'
  | 'briefcase'
  | 'plane'
  | 'car'
  | 'utensils'
  | 'dog'
  | 'cat'
  | 'trophy'
  | 'drama'
  | 'bot'
  | 'baby';

export interface Category {
  id: string;
  name: string;
  icon: IconRef;
  color?: string;
  order: number;
  /** The "Libre" (free) category: cannot be deleted or renamed. */
  isSystem: boolean;
  /** Players per team, null = unlimited. */
  defaultPlayers: number | null;
  defaultDurationSec: number | null;
  /** What the category asks of the players (shown when picking it). */
  description?: string;
}

export interface Family {
  id: string;
  name: string;
  icon?: IconRef;
  order: number;
}

export interface ImproTheme {
  id: string;
  title: string;
  nature: Nature;
  categoryId: string;
  familyId: string | null;
  /** Players PER TEAM, null = unlimited. */
  players: number | null;
  durationSec: number;
  /** null falls back to the category icon. */
  icon: IconRef | null;
  favorite: boolean;
  usedCount: number;
  lastUsedAt: number | null;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export type ThemeDraft = Pick<
  ImproTheme,
  'title' | 'nature' | 'categoryId' | 'familyId' | 'players' | 'durationSec' | 'icon'
>;

export interface Player {
  id: string;
  name: string;
  number: number | null;
}

/** A team of the user's list ("Mes équipes"), reusable across matches. */
export interface Team {
  id: string;
  name: string;
  color: string;
  players: Player[];
}

/** A team inside one match: a copy of a saved team (or created on the fly) plus its score. */
export interface MatchTeam extends Team {
  /** Saved team it was picked from, null when created on the fly for this match only. */
  sourceTeamId: string | null;
  fouls: number;
  /** Manually entered points. */
  points: number;
}

/** Category of a card: one from the library, or a free-text name kept on the card only. */
export type CardCategory = { kind: 'library'; id: string } | { kind: 'custom'; name: string };

export type CardStatus = 'todo' | 'caucus' | 'playing' | 'done';

/** What the referee announces: the "carton". Data is copied into the card (no live link to the library). */
export interface CardDraft {
  theme: string;
  nature: Nature;
  category: CardCategory;
  /** Players PER TEAM, null = unlimited. */
  players: number | null;
  durationSec: number;
}

export interface Card extends CardDraft {
  id: string;
  status: CardStatus;
  playedDurationSec?: number;
  /** Library theme this card was created from, if any. */
  sourceThemeId: string | null;
}

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

/** Shared by the global timer, caucus and play phases. Time is derived from `endsAt`, never from ticks. */
export interface TimerState {
  durationSec: number;
  status: TimerStatus;
  /** Epoch ms at which the timer reaches zero, while running. */
  endsAt: number | null;
  /** Frozen remaining time while idle/paused/finished (may be negative = overtime). */
  remainingMs: number;
  /** Thresholds (seconds) that already triggered a vibration. */
  firedAlerts: number[];
}

/** One point awarded to `toTeamId` because `fromTeamId` reached a multiple of N fouls. */
export interface FoulPenalty {
  id: string;
  fromTeamId: string;
  toTeamId: string;
  /** Foul count of `fromTeamId` that triggered the penalty. */
  atFoul: number;
}

export type PhaseKind = 'caucus' | 'play';

export interface MatchPhase {
  cardId: string;
  kind: PhaseKind;
  timer: TimerState;
}

export interface Match {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  durationMin: number;
  globalTimer: TimerState;
  pointsEnabled: boolean;
  teams: MatchTeam[];
  penalties: FoulPenalty[];
  cards: Card[];
  currentCardId: string | null;
  phase: MatchPhase | null;
}

export interface Rule {
  id: string;
  title: string;
  body: string;
  order: number;
}

export interface Gesture {
  id: string;
  name: string;
  /** Short hint shown under the name, e.g. "bras croisés". */
  hint: string;
  description: string;
  icon: IconRef;
  images: string[];
  order: number;
}

export type AlertThreshold = 120 | 60 | 30 | 10 | 0;

export interface VibrationSettings {
  enabled: boolean;
  at120: boolean;
  at60: boolean;
  at30: boolean;
  at10: boolean;
  atEnd: boolean;
  globalTimer: boolean;
}

export type AppearanceMode = 'light' | 'dark' | 'system';

export interface Settings {
  vibrations: VibrationSettings;
  caucusSec: number;
  defaultThemeDurationSec: number;
  defaultGlobalDurationMin: number;
  autoStartPlayAfterCaucus: boolean;
  keepScreenOn: boolean;
  pointsEnabledByDefault: boolean;
  foulPenalty: { enabled: boolean; foulsPerPoint: number };
  showAlertToasts: boolean;
  appearance: AppearanceMode;
}
