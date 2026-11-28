import { router, useLocalSearchParams } from 'expo-router';
import { Pencil, Timer, Users } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { categoryName } from '@/domain/cards';
import { CardEditorSheet } from '@/features/match/CardEditorSheet';
import { useMatchKeepAwake } from '@/hooks/useMatchKeepAwake';
import { t } from '@/i18n/fr';
import { formatDuration, formatNature, formatPlayers } from '@/i18n/format';
import { useLibraryStore } from '@/stores/libraryStore';
import { useMatchById, useMatchStore } from '@/stores/matchStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Waves } from '@/ui/Decor';
import { IconButton } from '@/ui/IconButton';
import { Screen } from '@/ui/Screen';
import { EmptyState } from '@/ui/Section';
import { cardShadow } from '@/ui/styles';
import { goBackOr, TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { fonts, radius, spacing } from '@/ui/tokens';

function titleSize(title: string): number {
  if (title.length <= 18) return 54;
  if (title.length <= 34) return 46;
  if (title.length <= 56) return 38;
  return 32;
}

/** Full-screen "carton" to show the theme to players and audience. */
export default function CardScreen() {
  const p = usePalette();
  const { id, cardId } = useLocalSearchParams<{ id: string; cardId: string }>();
  const match = useMatchById(id);
  const startPhase = useMatchStore((s) => s.startPhase);
  const categories = useLibraryStore((s) => s.categories);
  const caucusSec = useSettingsStore((s) => s.settings.caucusSec);
  const [editing, setEditing] = useState(false);
  useMatchKeepAwake();

  const card = match?.cards.find((c) => c.id === cardId);
  const pacing = { pathname: '/match/[id]', params: { id } } as const;

  const launchCaucus = () => {
    if (!match || !card) return;
    const target = match.phase && match.phase.cardId !== card.id ? match.phase.cardId : card.id;
    if (!match.phase) startPhase(match.id, card.id, 'caucus', caucusSec);
    router.replace({ pathname: '/match/[id]/live/[cardId]', params: { id: match.id, cardId: target } });
  };

  const header = (
    <TopBar
      title={t.card.title}
      onBack={() => goBackOr(`/match/${id}`)}
      right={
        card ? (
          <IconButton label={t.pacing.editCard} onPress={() => setEditing(true)}>
            <Pencil size={22} color={p.text} />
          </IconButton>
        ) : null
      }
    />
  );

  if (!match || !card) {
    return (
      <Screen header={header}>
        <EmptyState emoji="🃏" title={t.card.noCard} />
        <Button label={t.live.backToPacing} onPress={() => router.replace(match ? pacing : '/')} />
      </Screen>
    );
  }

  const size = titleSize(card.theme);
  return (
    <Screen
      header={header}
      scroll={false}
      background={<Waves height={220} />}
      footer={<Button label={t.card.launchCaucus(formatDuration(caucusSec))} size="large" onPress={launchCaucus} />}>
      <Animated.View entering={ZoomIn.duration(260)} style={[styles.card, { backgroundColor: p.card }, cardShadow(p, 'strong')]}>
        <View style={styles.pills}>
          <View style={[styles.pill, { backgroundColor: card.nature === 'mixed' ? p.primary : p.amber }]}>
            <Txt variant="label" color={card.nature === 'mixed' ? p.onPrimary : p.onAmber}>
              {formatNature(card.nature)}
            </Txt>
          </View>
          <View style={[styles.pill, { backgroundColor: p.card, borderWidth: 1, borderColor: p.border }]}>
            <Txt variant="label">{categoryName(card.category, categories)}</Txt>
          </View>
        </View>

        <Animated.View entering={FadeIn.delay(120)} style={styles.titleBox}>
          <Txt align="center" numberOfLines={5} adjustsFontSizeToFit style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}>
            {card.theme}
          </Txt>
        </Animated.View>

        <View style={styles.tiles}>
          <Card style={styles.tile}>
            <Users size={30} color={p.primary} />
            <Txt variant="title" align="center">
              {formatPlayers(card.players)}
            </Txt>
          </Card>
          <Card style={styles.tile}>
            <Timer size={30} color={p.primary} />
            <Txt variant="title" align="center">
              {formatDuration(card.durationSec)}
            </Txt>
          </Card>
        </View>
      </Animated.View>

      <CardEditorSheet matchId={match.id} card={card} visible={editing} onClose={() => setEditing(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 32, padding: spacing.xl, marginVertical: spacing.sm, gap: spacing.lg },
  pills: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  pill: { height: 40, paddingHorizontal: spacing.lg, borderRadius: radius.pill, justifyContent: 'center' },
  titleBox: { flex: 1, justifyContent: 'center' },
  title: { fontFamily: fonts.display },
  tiles: { flexDirection: 'row', gap: spacing.md },
  tile: { flex: 1, alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.lg, paddingHorizontal: spacing.sm },
});
