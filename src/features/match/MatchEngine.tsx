import { useEffect } from 'react';
import { AppState } from 'react-native';

import { checkAlerts, enabledThresholds, pendingAlertTimes } from '@/domain/alerts';
import { finishTimer, remainingMs } from '@/domain/timer';
import type { AlertThreshold, Match } from '@/domain/types';
import { t } from '@/i18n/fr';
import { formatThreshold } from '@/i18n/format';
import { cancelBackgroundAlerts, scheduleBackgroundAlerts } from '@/services/backgroundAlerts';
import { vibrate, type VibrationKind } from '@/services/vibration';
import { useMatchStore } from '@/stores/matchStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { toast } from '@/ui/feedback';

const TICK_MS = 250;
const CAUCUS_THRESHOLDS: AlertThreshold[] = [0];

function notify(kind: VibrationKind, label: string) {
  vibrate(kind);
  if (useSettingsStore.getState().settings.showAlertToasts) toast(t.alerts.toast(label));
}

/** Global timer thresholds: the end always counts, intermediate ones only when enabled. */
function globalThresholds(): AlertThreshold[] {
  const v = useSettingsStore.getState().settings.vibrations;
  const all = enabledThresholds(v);
  return v.globalTimer ? all : all.filter((x) => x === 0);
}

function tickMatch(match: Match, now: number) {
  const store = useMatchStore.getState();
  const settings = useSettingsStore.getState().settings;

  // Phase (caucus / play) timer.
  const phase = match.phase;
  if (phase && phase.timer.status === 'running') {
    const thresholds =
      phase.kind === 'caucus'
        ? settings.vibrations.enabled
          ? CAUCUS_THRESHOLDS
          : []
        : enabledThresholds(settings.vibrations);
    const result = checkAlerts(phase.timer, now, thresholds);
    if (result.fire !== null) {
      store.setPhaseTimer(match.id, { ...phase.timer, firedAlerts: result.firedAlerts });
      if (phase.kind === 'caucus') notify('caucusEnd', t.alerts.caucusOver);
      else notify(result.fire, formatThreshold(result.fire));
    }
    if (phase.kind === 'caucus' && remainingMs(phase.timer, now) <= 0 && settings.autoStartPlayAfterCaucus) {
      const card = match.cards.find((c) => c.id === phase.cardId);
      if (card) store.startPhase(match.id, card.id, 'play', card.durationSec);
    }
  }

  // Global match timer: stops at zero.
  const global = match.globalTimer;
  if (global.status === 'running') {
    const result = checkAlerts(global, now, globalThresholds());
    const over = remainingMs(global, now) <= 0;
    if (result.fire !== null || over) {
      const fired = { ...global, firedAlerts: result.firedAlerts };
      store.setGlobalTimer(match.id, over ? { ...finishTimer(fired, now), remainingMs: 0 } : fired);
      if (result.fire !== null) {
        notify(result.fire, result.fire === 0 ? t.alerts.globalOver : formatThreshold(result.fire));
      }
    }
  }
}

function isRunning(match: Match): boolean {
  return match.globalTimer.status === 'running' || match.phase?.timer.status === 'running';
}

/**
 * Headless component mounted at the root: watches running timers of every match,
 * fires vibrations at thresholds, chains caucus → play when configured, and hands
 * alerts over to silent notifications while the app is in background.
 */
export function MatchEngine() {
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      useMatchStore.getState().matches.filter(isRunning).forEach((m) => tickMatch(m, now));
    };
    const id = setInterval(tick, TICK_MS);

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        cancelBackgroundAlerts();
        tick();
        return;
      }
      if (state !== 'background') return;
      const thresholds = enabledThresholds(useSettingsStore.getState().settings.vibrations);
      const alerts = useMatchStore
        .getState()
        .matches.filter(isRunning)
        .flatMap((m) => [
          ...(m.phase?.kind === 'play' ? pendingAlertTimes(m.phase.timer, thresholds) : []),
          ...pendingAlertTimes(m.globalTimer, globalThresholds()),
        ]);
      if (alerts.length > 0) scheduleBackgroundAlerts(alerts);
    });

    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);

  return null;
}
