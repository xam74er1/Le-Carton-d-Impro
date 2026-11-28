import { router } from 'expo-router';
import { BookOpen, ChevronRight, EllipsisVertical, Lightbulb, Play, Settings, Users } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import type { Match } from '@/domain/types';
import { t } from '@/i18n/fr';
import { formatMinutes } from '@/i18n/format';
import { useMatches, useMatchStore } from '@/stores/matchStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Dot, Logo, Waves } from '@/ui/Decor';
import { choose, confirm, toastWithUndo } from '@/ui/feedback';
import { IconButton } from '@/ui/IconButton';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/Section';
import { Txt } from '@/ui/Txt';
import { sizes, spacing } from '@/ui/tokens';

function isLive(match: Match): boolean {
  return match.globalTimer.status === 'running' || match.globalTimer.status === 'paused' || match.phase !== null;
}

export default function HomeScreen() {
  const p = usePalette();
  const matches = useMatches();
  const deleteMatch = useMatchStore((s) => s.deleteMatch);
  const restoreMatch = useMatchStore((s) => s.restoreMatch);

  const openMatch = (id: string) => router.push({ pathname: '/match/[id]', params: { id } });

  const openMenu = async (match: Match) => {
    const choice = await choose(match.name, [
      { value: 'edit', label: t.pacing.editMatch },
      { value: 'delete', label: t.pacing.deleteMatch, tone: 'danger' },
      { value: 'cancel', label: t.common.cancel },
    ]);
    if (choice === 'edit') router.push({ pathname: '/match/edit', params: { id: match.id } });
    if (choice === 'delete') {
      const ok = await confirm(t.pacing.deleteMatchConfirm(match.name), {
        confirmLabel: t.common.delete,
        cancelLabel: t.common.cancel,
        destructive: true,
      });
      if (!ok) return;
      const removed = deleteMatch(match.id);
      if (removed) toastWithUndo(t.pacing.matchDeleted, t.common.undo, () => restoreMatch(removed.match, removed.index));
    }
  };

  const menu = [
    { label: t.home.themes, icon: <Lightbulb size={30} color={p.amber} fill="#FDE68A" />, href: '/themes' },
    { label: t.home.rules, icon: <BookOpen size={30} color={p.primary} />, href: '/rules' },
    { label: t.home.teams, icon: <Users size={30} color={p.primary} />, href: '/teams' },
    { label: t.home.settings, icon: <Settings size={30} color={p.primary} />, href: '/settings' },
  ] as const;

  return (
    <Screen bottomInset={false} background={<Waves height={150} />}>
      <View style={styles.hero}>
        <Logo size={120} />
        <Txt variant="display" align="center" style={styles.appName}>
          <Txt variant="display" color={p.primaryDark} style={styles.appName}>
            {t.appNameFirst}{' '}
          </Txt>
          <Txt variant="display" color={p.amber} style={styles.appName}>
            {t.appNameSecond}
          </Txt>
        </Txt>
        <Txt variant="body" tone="secondary" align="center">
          {t.tagline}
        </Txt>
      </View>

      <Button
        label={t.home.createMatch}
        size="large"
        icon={<Play size={22} color={p.onPrimary} fill={p.onPrimary} />}
        onPress={() => router.push('/match/edit')}
      />

      <SectionHeader title={t.home.myMatches} />
      {matches.length === 0 ? (
        <Txt variant="small" tone="secondary">
          {t.home.noMatches}
        </Txt>
      ) : (
        matches.map((match, index) => (
          <Animated.View key={match.id} entering={FadeInDown.delay(40 * index).duration(220)} layout={LinearTransition}>
            <Card
              style={styles.match}
              onPress={() => openMatch(match.id)}
              onLongPress={() => openMenu(match)}
              accessibilityLabel={match.name}>
              {isLive(match) ? <Dot color={p.danger} size={10} /> : null}
              <View style={styles.flex}>
                <Txt variant="label" numberOfLines={1}>
                  {match.name}
                </Txt>
                <Txt variant="caption" tone="secondary" numberOfLines={1}>
                  {[
                    t.home.matchMeta(match.cards.length, formatMinutes(match.durationMin)),
                    match.teams.map((team) => team.name).join(' · '),
                    isLive(match) ? t.home.live : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Txt>
              </View>
              <IconButton label={t.home.matchMenu} onPress={() => openMenu(match)} size={40}>
                <EllipsisVertical size={20} color={p.textSecondary} />
              </IconButton>
            </Card>
          </Animated.View>
        ))
      )}

      <View style={styles.menuList}>
        {menu.map((item) => (
          <Card
            key={item.href}
            style={styles.menu}
            onPress={() => router.push(item.href)}
            accessibilityLabel={item.label.replace('\n', ' ')}>
            <View style={styles.menuIcon}>{item.icon}</View>
            <Txt variant="label" style={styles.flex}>
              {item.label}
            </Txt>
            <ChevronRight color={p.textMuted} size={20} />
          </Card>
        ))}
      </View>
      <View style={{ height: 80 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.xs, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  appName: { fontSize: 36, lineHeight: 44 },
  flex: { flex: 1 },
  match: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingLeft: spacing.lg, paddingRight: spacing.xs, minHeight: sizes.menu },
  menuList: { gap: spacing.md, marginTop: spacing.md },
  menu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    minHeight: sizes.menu,
    paddingVertical: spacing.sm,
  },
  menuIcon: { width: 40, alignItems: 'center' },
});
