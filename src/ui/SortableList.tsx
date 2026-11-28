import { GripVertical } from 'lucide-react-native';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import ReorderableList, { useReorderableDrag } from 'react-native-reorderable-list';

import { t } from '@/i18n/fr';
import { tapFeedback } from '@/services/vibration';

import { usePalette } from './appearance';

export interface SortableListProps<T> {
  data: T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => ReactElement;
  onMove: (from: number, to: number) => void;
  header?: ReactElement;
  footer?: ReactElement;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

/** Drag-and-drop list (native). The browser preview uses SortableList.web.tsx. */
export function SortableList<T>({
  data,
  keyExtractor,
  renderItem,
  onMove,
  header,
  footer,
  contentContainerStyle,
}: SortableListProps<T>) {
  return (
    <ReorderableList
      data={data}
      keyExtractor={keyExtractor}
      renderItem={({ item, index }) => renderItem(item, index)}
      onReorder={({ from, to }) => onMove(from, to)}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      contentContainerStyle={contentContainerStyle}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    />
  );
}

/** Returns a function starting the drag of the current cell (for long-press on a whole card). */
export function useSortableDrag(): (() => void) | undefined {
  const drag = useReorderableDrag();
  return () => {
    tapFeedback();
    drag();
  };
}

/** Grip shown on the left of each sortable row. Must be rendered inside a SortableList cell. */
export function DragHandle(_props: { index: number; count: number; onMove: (from: number, to: number) => void }) {
  const p = usePalette();
  const drag = useSortableDrag();
  return (
    <Pressable
      accessibilityLabel={t.manage.dragHint}
      onPressIn={drag}
      hitSlop={10}
      style={styles.handle}>
      <GripVertical color={p.textMuted} size={22} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  handle: { width: 32, height: 44, alignItems: 'center', justifyContent: 'center' },
});
