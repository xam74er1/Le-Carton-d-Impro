import { router, useLocalSearchParams, useNavigation, usePreventRemove } from 'expo-router';
import { Pause, Play, SkipForward, Square } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { enabledThresholds, nextAlert } from '@/domain/alerts';
import { categoryName, nextPendingCard } from '@/domain/cards';
import { progress, remainingMs } from '@/domain/timer';
import { LiveHeader } from '@/features/match/LiveHeader';
import { useFoulActions } from '@/features/match/useFoulActions';
import { useMatchKeepAwake } from '@/hooks/useMatchKeepAwake';
import { useNow } from '@/hooks/useNow';
import { t } from '@/i18n/fr';
import { formatClock, formatDuration, formatFouls, formatNature, formatThreshold } from '@/i18n/format';
import { useLibraryStore } from '@/stores/libraryStore';
import { useMatchById, useMatchStore } from '@/stores/matchStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Dot } from '@/ui/Decor';
import { choose } from '@/ui/feedback';
import { askRemaining } from '@/features/match/askRemaining';
import { RingTimer } from '@/ui/RingTimer';
import { Screen } from '@/ui/Screen';
import { EmptyState } from '@/ui/Section';
import { Txt } from '@/ui/Txt';
import { fonts, radius, sizes, spacing } from '@/ui/tokens';

function usePulse(active: boolean) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (active) {
      scale.value = withRepeat(withSequence(withTiming(1.06, { duration: 350 }), withTiming(1, { duration: 350 })), -1);
    } else {
      cancelAnimation(scale);
      scale.value = withTiming(1, { duration: 150 });
    }
  }, [active, scale]);
  return useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
}

/** Caucus then play for one card: big ring timer, pause, finish, fouls. */
export default function LiveScreen() {
  const p = usePalette();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const { id, cardId } = useLocalSearchParams<{ id: string; cardId: string }>();
  const match = useMatchById(id);
  const store = useMatchStore();
  const categories = useLibraryStore((s) => s.categories);
  const settings = useSettingsStore((s) => s.settings);
  const changeFouls = useFoulActions(id);
  const now = useNow(100);
  useMatchKeepAwake();

  const cardIndex = match?.cards.findIndex((c) => c.id === cardId) ?? -1;
  const card = cardIndex >= 0 ? match!.cards[cardIndex] : null;
  const phase = match?.phase?.cardId === cardId ? match.phase : null;
  const running = phase?.timer.status === 'running';
  const remaining = phase ? remainingMs(phase.timer, now) : 0;

  const isCaucus = phase?.kind === 'caucus';
  const isPlay = phase?.kind === 'play';
  const pulseCaucus = usePulse(!!isCaucus && remaining <= 0);
  const pulseClock = usePulse(isPlay && running && remaining <= 10_000 && remaining > -1000);

  // Ask before leaving a running timer (Android back button / gesture).
  usePreventRemove(!!phase && phase.timer.status === 'running', ({ data }) => {
    choose(t.live.leaveTitle, [
      { value: 'keep', label: t.live.leaveKeep, tone: 'primary' },
      { value: 'stop', label: t.live.leaveStop, tone: 'danger' },
      { value: 'cancel', label: t.common.cancel },
    ]).then((choice) => {
      if (choice === 'cancel' || choice === null) return;
      if (choice === 'stop') useMatchStore.getState().abortPhase(id);
      navigation.dispatch(data.action);
    });
  });

  const pacing = { pathname: '/match/[id]', params: { id } } as const;

  if (!match || !card) {
    return (
      <Screen>
        <EmptyState emoji="⏱️" title={t.card.noCard} />
        <Button label={t.live.backToPacing} onPress={() => router.replace(match ? pacing : '/')} />
      </Screen>
    );
  }

  const next = nextPendingCard(match.cards, card.id);
  const goNext = () => {
    if (next) router.replace({ pathname: '/match/[id]/card/[cardId]', params: { id: match.id, cardId: next.id } });
    else router.replace(pacing);
  };

  const upcoming = isPlay && phase ? nextAlert(phase.timer, now, enabledThresholds(settings.vibrations)) : null;
  const ringSize = Math.min(width - spacing.screen * 2, 330);
  const clockSize = Math.min(92, ringSize * 0.26);
  const clockColor = !isPlay ? p.text : remaining <= 10_000 ? p.danger : remaining <= 60_000 ? p.amber : p.success;

  const adjust = async () => {
    const choice = await choose(t.live.adjust, [
      { value: '+', label: t.live.addTime },
      { value: '-', label: t.live.removeTime },
      { value: 'set', label: t.live.setRemaining },
      { value: 'cancel', label: t.common.cancel },
    ]);
    if (choice === '+') store.adjustPhase(match.id, 15_000);
    if (choice === '-') store.adjustPhase(match.id, -15_000);
    if (choice === 'set') {
      const sec = await askRemaining(remaining);
      if (sec !== null) store.setPhaseRemaining(match.id, sec * 1000);
    }
  };

  const steps = [
    { key: 'caucus', label: t.live.stepCaucus, value: formatDuration(settings.caucusSec), active: isCaucus },
    { key: 'play', label: t.live.stepPlay, value: formatDuration(card.durationSec), active: isPlay },
    { key: 'next', label: t.live.stepNext, value: next ? next.theme : '—', active: !phase },
  ];

  return (
    <Screen header={<LiveHeader globalTimer={match.globalTimer} now={now} onToggleGlobal={() => store.toggleGlobal(match.id)} />}>
      <View style={styles.context}>
        <Txt variant="caption" tone="secondary" align="center">
          {t.live.context(cardIndex + 1, categoryName(card.category, categories), formatNature(card.nature))}
        </Txt>
        <Txt variant="title" align="center" numberOfLines={2}>
          {card.theme}
        </Txt>
      </View>

      {phase ? (
        <>
          <Animated.View style={[styles.ringWrap, isCaucus ? pulseCaucus : pulseClock]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={running ? t.live.pause : t.live.resume}
              accessibilityHint={t.live.tapToPause}
              onPress={() => store.togglePhase(match.id)}
              onLongPress={adjust}>
              <RingTimer size={ringSize} progress={progress(phase.timer, now)} color={isPlay ? clockColor : undefined} stroke={16}>
                <Txt variant="title" tone="secondary">
                  {isCaucus ? t.live.caucus : remaining < 0 ? t.live.overtime : t.live.play}
                </Txt>
                <Txt style={[styles.clock, { color: running ? clockColor : p.textMuted, fontSize: clockSize, lineHeight: clockSize * 1.1 }]}>
                  {formatClock(isCaucus ? Math.max(0, remaining) : remaining, { minDigits: isCaucus ? 2 : 1 })}
                </Txt>
                {!running ? (
                  <Txt variant="caption" tone="muted">
                    {t.live.pause}
                  </Txt>
                ) : null}
              </RingTimer>
            </Pressable>
          </Animated.View>

          {isCaucus ? (
            <Button
              label={t.live.launchPlay}
              size="large"
              icon={<Play size={20} color={p.onPrimary} fill={p.onPrimary} />}
              onPress={() => store.startPhase(match.id, card.id, 'play', card.durationSec)}
            />
          ) : (
            <>
              <View style={styles.actions}>
                <Button
                  label={running ? t.live.pause : t.live.resume}
                  variant="success"
                  icon={running ? <Pause size={20} color="#FFFFFF" fill="#FFFFFF" /> : <Play size={20} color="#FFFFFF" fill="#FFFFFF" />}
                  onPress={() => store.togglePhase(match.id)}
                  style={styles.flex}
                />
                <Button
                  label={t.live.finish}
                  variant="outline"
                  icon={<Square size={18} color={p.text} />}
                  onPress={() => store.finishPlay(match.id)}
                  style={styles.flex}
                />
              </View>
              <Txt variant="caption" tone="secondary" align="center">
                {remaining <= 0
                  ? t.live.timeUp
                  : upcoming !== null
                    ? t.live.nextVibration(formatThreshold(upcoming))
                    : t.live.noMoreVibration}
              </Txt>
            </>
          )}
        </>
      ) : (
        <View style={styles.doneBox}>
          <EmptyState emoji="👏" title={t.live.finished} />
          <Button label={t.live.nextCard} icon={<SkipForward size={20} color={p.onPrimary} />} onPress={goNext} disabled={!next} />
          <Button label={t.live.backToPacing} variant="secondary" onPress={() => router.replace(pacing)} />
        </View>
      )}

      {isCaucus ? (
        <View style={styles.steps}>
          {steps.map((step) => (
            <View key={step.key} style={styles.step}>
              <View
                style={[
                  styles.stepDot,
                  { backgroundColor: step.active ? p.primary : p.toggleOff },
                  step.active ? { borderColor: p.lavender, borderWidth: 4 } : null,
                ]}
              />
              <Txt variant={step.active ? 'label' : 'body'} tone={step.active ? 'default' : 'secondary'} style={styles.flex}>
                {step.label}
              </Txt>
              <Txt variant="small" tone="secondary" numberOfLines={1} style={styles.stepValue}>
                {step.value}
              </Txt>
            </View>
          ))}
        </View>
      ) : null}

      {isPlay ? (
        <View style={styles.fouls}>
          {match.teams.map((team) => (
            <Pressable
              key={team.id}
              accessibilityRole="button"
              accessibilityLabel={t.live.foulAdd(team.name)}
              accessibilityHint={t.live.foulHint}
              onPress={() => changeFouls(team.id, 1)}
              onLongPress={() => changeFouls(team.id, -1)}
              style={({ pressed }) => [styles.foulPill, { backgroundColor: p.card, borderColor: p.border, opacity: pressed ? 0.7 : 1 }]}>
              <Dot color={team.color} size={12} />
              <Txt variant="small" numberOfLines={1}>
                {`${team.name} · ${formatFouls(team.fouls)}`}
              </Txt>
              <Txt variant="label" tone="primary">
                +
              </Txt>
            </Pressable>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  context: { gap: spacing.xs, paddingTop: spacing.sm },
  ringWrap: { alignItems: 'center', paddingVertical: spacing.sm },
  clock: { fontFamily: fonts.display, fontVariant: ['tabular-nums'], includeFontPadding: false },
  actions: { flexDirection: 'row', gap: spacing.md },
  steps: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 40 },
  stepDot: { width: 20, height: 20, borderRadius: 10 },
  stepValue: { maxWidth: '45%' },
  fouls: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  foulPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: sizes.touch,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  doneBox: { gap: spacing.md },
});
