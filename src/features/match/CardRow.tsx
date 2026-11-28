import { Check, Clock, Pencil, Timer, Trash2, Users } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import type { CardPlan } from '@/domain/planning';
import type { Card, IconRef } from '@/domain/types';
import { t } from '@/i18n/fr';
import { formatDuration, formatNature, formatPlayers } from '@/i18n/format';
import { usePalette } from '@/ui/appearance';
import { Card as CardView } from '@/ui/Card';
import { IconButton } from '@/ui/IconButton';
import { IconView } from '@/ui/IconView';
import { DragHandle, useSortableDrag } from '@/ui/SortableList';
import { Txt } from '@/ui/Txt';
import { radius, spacing } from '@/ui/tokens';

interface CardRowProps {
  card: Card;
  index: number;
  count: number;
  categoryName: string;
  categoryIcon?: IconRef;
  current: boolean;
  plan?: CardPlan;
  /** Opens the quick change-the-plan menu. */
  onQuickMenu: () => void;
  onMove: (from: number, to: number) => void;
  onOpen: () => void;
  onCaucus: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** One "carton" in the match pacing: drag handle, category, theme, meta, Caucus, edit, delete. */
export function CardRow({ card, index, count, categoryName, categoryIcon, current, plan, onQuickMenu, onMove, onOpen, onCaucus, onEdit, onDelete }: CardRowProps) {
  const p = usePalette();
  const drag = useSortableDrag();
  const done = card.status === 'done';
  const busy = card.status === 'caucus' || card.status === 'playing';
  const label = `${index + 1} · ${categoryName}`;
  // Light colour by type: violet for mixed, amber for compared.
  const tint = card.nature === 'compared' ? p.amber : p.primary;

  return (
    <View style={styles.cell}>
      <CardView
        selected={current && !done}
        onPress={onOpen}
        onLongPress={drag}
        accessibilityLabel={`${label} · ${card.theme}`}
        style={[styles.card, { backgroundColor: tint + '1F', borderLeftWidth: 4, borderLeftColor: tint }, done ? { opacity: 0.55 } : null]}>
        <DragHandle index={index} count={count} onMove={onMove} />
        <View style={styles.text}>
          <View style={styles.line}>
            {categoryIcon ? <IconView icon={categoryIcon} size={14} /> : null}
            <Txt variant="caption" tone="primary" weight="semibold" numberOfLines={1} style={styles.flex}>
              {label}
            </Txt>
          </View>
          <Txt variant="label" numberOfLines={2}>
            {card.theme}
          </Txt>
          <View style={styles.line}>
            <Txt variant="caption" tone="secondary">
              {formatNature(card.nature)}
            </Txt>
            <Users size={12} color={p.textMuted} />
            <Txt variant="caption" tone="secondary">
              {formatPlayers(card.players, { short: true })}
            </Txt>
            <Timer size={12} color={p.textMuted} />
            <Txt variant="caption" tone="secondary">
              {formatDuration(card.durationSec)}
            </Txt>
          </View>
          {plan ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t.pacing.quickTitle} · ${card.theme}`}
              onPress={onQuickMenu}
              hitSlop={6}
              style={[styles.plan, { backgroundColor: plan.fits ? p.lavender : p.amber }]}>
              <Clock size={12} color={plan.fits ? p.primaryDark : p.onAmber} />
              <Txt variant="caption" weight="semibold" color={plan.fits ? p.primaryDark : p.onAmber}>
                {plan.fits
                  ? plan.startsInSec === 0
                    ? t.pacing.next
                    : t.pacing.startsIn(formatDuration(plan.startsInSec))
                  : t.pacing.noFit}
              </Txt>
            </Pressable>
          ) : null}
        </View>
        {done ? (
          <View style={[styles.doneBadge, { backgroundColor: p.lavender }]}>
            <Check size={16} color={p.successText} />
            <Txt variant="caption" color={p.successText}>
              {t.pacing.done}
            </Txt>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${t.pacing.caucus} · ${card.theme}`}
            onPress={onCaucus}
            style={({ pressed }) => [styles.caucus, { backgroundColor: p.amber, opacity: pressed ? 0.8 : 1 }]}>
            <Txt variant="small" weight="bold" color={p.onAmber}>
              {t.pacing.caucus}
            </Txt>
          </Pressable>
        )}
        <View style={styles.actions}>
          <IconButton label={t.pacing.editCard} onPress={onEdit} size={34}>
            <Pencil size={17} color={p.textSecondary} />
          </IconButton>
          {!busy ? (
            <IconButton label={t.pacing.deleteCard} onPress={onDelete} size={34}>
              <Trash2 size={17} color={p.textMuted} />
            </IconButton>
          ) : null}
        </View>
      </CardView>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { paddingBottom: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 2,
    paddingLeft: spacing.xs,
    paddingRight: spacing.xs,
    minHeight: 80,
  },
  text: { flex: 1, gap: 2 },
  flex: { flexShrink: 1 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2, marginTop: 2 },
  line: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5 },
  caucus: { height: 44, paddingHorizontal: 12, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  doneBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, height: 30, borderRadius: radius.pill },
  actions: { alignItems: 'center' },
});
