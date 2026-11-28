import { router, useLocalSearchParams } from 'expo-router';
import { EllipsisVertical, Pause, Pencil, Play, RotateCcw } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { categoryName, findCategory } from '@/domain/cards';
import { matchStats, nextSlotIndex, planMatch } from '@/domain/planning';
import { remainingMs } from '@/domain/timer';
import type { Card } from '@/domain/types';
import { CardEditorSheet } from '@/features/match/CardEditorSheet';
import { CardRow } from '@/features/match/CardRow';
import { PlanSummary } from '@/features/match/PlanSummary';
import { SignsMemoButton } from '@/features/rules/SignsMemo';
import { Scoreboard } from '@/features/match/Scoreboard';
import { askRemaining } from '@/features/match/askRemaining';
import { useMatchKeepAwake } from '@/hooks/useMatchKeepAwake';
import { useNow } from '@/hooks/useNow';
import { t } from '@/i18n/fr';
import { formatClock, formatDuration } from '@/i18n/format';
import { useLibraryStore } from '@/stores/libraryStore';
import { useMatchById, useMatchStore } from '@/stores/matchStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Card as CardView } from '@/ui/Card';
import { choose, confirm, toast, toastWithUndo } from '@/ui/feedback';
import { IconButton } from '@/ui/IconButton';
import { Screen } from '@/ui/Screen';
import { EmptyState } from '@/ui/Section';
import { SortableList } from '@/ui/SortableList';
import { goBackOr, TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { fonts, sizes, spacing } from '@/ui/tokens';

/** Match pacing: global timer, score and the ordered list of cards. */
export default function MatchScreen() {
  const p = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const match = useMatchById(id);
  const store = useMatchStore();
  const categories = useLibraryStore((s) => s.categories);
  const caucusSec = useSettingsStore((s) => s.settings.caucusSec);
  const globalRunning = match?.globalTimer.status === 'running';
  const now = useNow(globalRunning ? 500 : 1000);
  useMatchKeepAwake(globalRunning);

  const [editor, setEditor] = useState<{ card: Card | null } | null>(null);

  if (!match) {
    return (
      <Screen header={<TopBar onBack={() => router.replace('/')} />}>
        <EmptyState emoji="🎭" title={t.pacing.noMatch} />
        <Button label={t.pacing.goHome} onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const openLive = (cardId: string) => router.push({ pathname: '/match/[id]/live/[cardId]', params: { id: match.id, cardId } });

  const startCaucus = (card: Card) => {
    if (match.phase && match.phase.cardId !== card.id) {
      // Another impro is running: go back to it instead of losing it.
      openLive(match.phase.cardId);
      return;
    }
    if (!match.phase) store.startPhase(match.id, card.id, 'caucus', caucusSec);
    openLive(card.id);
  };

  const deleteCard = (card: Card) => {
    const removed = store.deleteCard(match.id, card.id);
    if (removed) toastWithUndo(t.pacing.cardDeleted, t.common.undo, () => store.restoreCard(match.id, removed.card, removed.index));
  };

  const openMenu = async () => {
    const choice = await choose(match.name, [
      { value: 'teams', label: t.pacing.teams },
      { value: 'edit', label: t.pacing.editMatch },
      { value: 'delete', label: t.pacing.deleteMatch, tone: 'danger' },
      { value: 'cancel', label: t.common.cancel },
    ]);
    if (choice === 'teams') router.push({ pathname: '/match/[id]/teams', params: { id: match.id } });
    if (choice === 'edit') router.push({ pathname: '/match/edit', params: { id: match.id } });
    if (choice === 'delete') {
      const ok = await confirm(t.pacing.deleteMatchConfirm(match.name), {
        confirmLabel: t.common.delete,
        cancelLabel: t.common.cancel,
        destructive: true,
      });
      if (!ok) return;
      const removed = store.deleteMatch(match.id);
      router.replace('/');
      if (removed) toastWithUndo(t.pacing.matchDeleted, t.common.undo, () => store.restoreMatch(removed.match, removed.index));
    }
  };

  const globalOver = match.globalTimer.status === 'finished';
  const editGlobal = async () => {
    const current = remainingMs(match.globalTimer, Date.now());
    const sec = await askRemaining(current);
    if (sec !== null) store.adjustGlobal(match.id, sec * 1000 - remainingMs(match.globalTimer, Date.now()));
  };
  const move = (from: number, to: number) => store.moveCard(match.id, from, to);
  const plan = planMatch(match, now, caucusSec);
  const stats = matchStats(match.cards);

  const globalPristine =
    match.globalTimer.status === 'idle' &&
    match.globalTimer.remainingMs === match.globalTimer.durationSec * 1000 &&
    match.cards.every((c) => c.status === 'todo');
  const resetGlobal = async () => {
    const ok = await confirm(t.pacing.resetGlobalConfirm(formatDuration(match.globalTimer.durationSec)), {
      confirmLabel: t.pacing.resetGlobal,
      cancelLabel: t.common.cancel,
      destructive: true,
    });
    if (!ok) return;
    store.resetProgress(match.id);
    toast(t.pacing.globalReset);
  };

  const quickMenu = async (card: Card) => {
    const info = plan.cards[card.id];
    const index = match.cards.findIndex((c) => c.id === card.id);
    const target = nextSlotIndex(match.cards, card.id);
    const setDuration = (deltaSec: number) =>
      store.updateCard(match.id, card.id, { ...card, durationSec: Math.max(30, card.durationSec + deltaSec) });
    const when = info ? (info.startsInSec === 0 ? t.pacing.next.toLowerCase() : t.pacing.startsIn(formatDuration(info.startsInSec))) : '';
    const choice = await choose(
      card.theme,
      [
        { value: 'play', label: t.pacing.quickPlayNow, tone: 'primary' },
        ...(target !== index ? [{ value: 'first' as const, label: t.pacing.quickFirst }] : []),
        ...(index < match.cards.length - 1 ? [{ value: 'last' as const, label: t.pacing.quickLast }] : []),
        { value: 'shorter', label: t.pacing.quickShorter },
        { value: 'longer', label: t.pacing.quickLonger },
        { value: 'cancel', label: t.common.cancel },
      ],
      info ? t.pacing.quickHint(when, info.fits) : undefined,
    );
    if (choice === 'play') startCaucus(card);
    if (choice === 'first') move(index, target);
    if (choice === 'last') move(index, match.cards.length - 1);
    if (choice === 'shorter') setDuration(-60);
    if (choice === 'longer') setDuration(60);
  };

  const header = (
    <View style={styles.listHeader}>
      <CardView style={styles.globalCard}>
        <View style={styles.flex}>
          <Txt variant="caption" tone="secondary">
            {globalOver ? t.pacing.globalOver : t.pacing.globalTime}
          </Txt>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.live.setRemaining}
            onPress={editGlobal}
            style={styles.globalClockButton}>
            <Txt style={[styles.globalClock, { color: globalOver ? p.danger : p.text }]}>
              {formatClock(remainingMs(match.globalTimer, now), { minDigits: 2 })}
            </Txt>
            <Pencil size={16} color={p.textMuted} />
          </Pressable>
        </View>
        {!globalPristine ? (
          <IconButton label={t.pacing.resetGlobal} variant="tinted" size={44} onPress={resetGlobal}>
            <RotateCcw size={20} color={p.text} />
          </IconButton>
        ) : null}
        {!globalOver ? (
          <IconButton
            label={globalRunning ? t.pacing.pauseGlobal : t.pacing.startGlobal}
            variant="primary"
            size={60}
            onPress={() => store.toggleGlobal(match.id)}>
            {globalRunning ? (
              <Pause size={26} color={p.onPrimary} fill={p.onPrimary} />
            ) : (
              <Play size={26} color={p.onPrimary} fill={p.onPrimary} />
            )}
          </IconButton>
        ) : null}
      </CardView>

      <PlanSummary plan={plan} stats={stats} />

      <Scoreboard match={match} />

      {match.phase ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => openLive(match.phase!.cardId)}
          style={[styles.resume, { backgroundColor: p.lavender }]}>
          <Txt variant="small" weight="semibold" tone="primary">
            {`▶ ${match.phase.kind === 'caucus' ? t.live.caucus : t.live.play} · ${t.live.resume}`}
          </Txt>
        </Pressable>
      ) : null}

      <View style={styles.orderRow}>
        <Txt variant="heading" style={styles.flex}>
          {t.pacing.cards}
        </Txt>
        <Txt variant="caption" tone="muted">
          {t.pacing.dragHint}
        </Txt>
      </View>
      {match.cards.length === 0 ? <EmptyState emoji="🃏" title={t.pacing.empty} /> : null}
    </View>
  );

  return (
    <Screen
      scroll={false}
      padded={false}
      header={
        <TopBar
          title={match.name}
          onBack={() => goBackOr('/')}
          right={
            <>
              <SignsMemoButton />
              <IconButton label={t.pacing.menu} onPress={openMenu}>
                <EllipsisVertical size={22} color={p.text} />
              </IconButton>
            </>
          }
        />
      }>
      <SortableList
        data={match.cards}
        keyExtractor={(card) => card.id}
        onMove={move}
        header={header}
        footer={
          <View style={styles.listFooter}>
            <Button label={t.pacing.addCard} variant="secondary" onPress={() => setEditor({ card: null })} />
          </View>
        }
        contentContainerStyle={styles.list}
        renderItem={(card, index) => (
          <CardRow
            card={card}
            index={index}
            count={match.cards.length}
            categoryName={categoryName(card.category, categories)}
            categoryIcon={findCategory(card.category, categories)?.icon}
            current={match.currentCardId === card.id}
            plan={plan.cards[card.id]}
            onQuickMenu={() => quickMenu(card)}
            onMove={move}
            onOpen={() => router.push({ pathname: '/match/[id]/card/[cardId]', params: { id: match.id, cardId: card.id } })}
            onCaucus={() => startCaucus(card)}
            onEdit={() => setEditor({ card })}
            onDelete={() => deleteCard(card)}
          />
        )}
      />
      <CardEditorSheet matchId={match.id} card={editor?.card ?? null} visible={!!editor} onClose={() => setEditor(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: {
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.xxl,
    width: '100%',
    maxWidth: sizes.maxContent + spacing.screen * 2,
    alignSelf: 'center',
  },
  listHeader: { gap: spacing.lg, paddingBottom: spacing.md },
  listFooter: { paddingTop: spacing.sm },
  globalCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: spacing.md },
  globalClock: { fontFamily: fonts.display, fontSize: 48, lineHeight: 56, fontVariant: ['tabular-nums'] },
  globalClockButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'flex-start' },
  resume: { borderRadius: 14, padding: spacing.md, alignItems: 'center' },
  orderRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs },
});
