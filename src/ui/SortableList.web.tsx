import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { t } from '@/i18n/fr';

import { usePalette } from './appearance';
import type { SortableListProps } from './SortableList';

/** Browser preview: plain list, reordering with up/down arrows instead of drag-and-drop. */
export function SortableList<T>({
  data,
  keyExtractor,
  renderItem,
  header,
  footer,
  contentContainerStyle,
}: SortableListProps<T>) {
  return (
    <FlatList
      data={data}
      keyExtractor={keyExtractor}
      renderItem={({ item, index }) => renderItem(item, index)}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      contentContainerStyle={contentContainerStyle}
      keyboardShouldPersistTaps="handled"
    />
  );
}

export function useSortableDrag(): (() => void) | undefined {
  return undefined;
}

export function DragHandle({ index, count, onMove }: { index: number; count: number; onMove: (from: number, to: number) => void }) {
  const p = usePalette();
  return (
    <View style={styles.handle} accessibilityLabel={t.manage.dragHint}>
      <Pressable disabled={index === 0} onPress={() => onMove(index, index - 1)} hitSlop={4}>
        <ChevronUp size={18} color={index === 0 ? p.border : p.textMuted} />
      </Pressable>
      <Pressable disabled={index === count - 1} onPress={() => onMove(index, index + 1)} hitSlop={4}>
        <ChevronDown size={18} color={index === count - 1 ? p.border : p.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  handle: { width: 32, alignItems: 'center', justifyContent: 'center' },
});
