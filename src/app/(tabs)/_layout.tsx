import { Tabs } from 'expo-router/js-tabs';
import { BookOpen, House, Lightbulb, Settings, type LucideIcon } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n/fr';
import { usePalette } from '@/ui/appearance';
import { cardShadow } from '@/ui/styles';
import { Txt } from '@/ui/Txt';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  index: { icon: House, label: t.tabs.home },
  themes: { icon: Lightbulb, label: t.tabs.themes },
  rules: { icon: BookOpen, label: t.tabs.rules },
  settings: { icon: Settings, label: t.tabs.settings },
};

/** Bottom bar from the mockups: white, rounded top, active tab in a lavender pill. */
function TabBar({ state, navigateToTab }: TabBarProps) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { backgroundColor: p.card, paddingBottom: insets.bottom }, cardShadow(p)]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const meta = TAB_ICONS[route.name];
        if (!meta) return null;
        const Icon = meta.icon;
        const color = focused ? p.primary : p.textMuted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={meta.label}
            accessibilityState={{ selected: focused }}
            onPress={() => {
              if (!focused) navigateToTab(route.key);
            }}
            style={styles.tab}>
            <View style={[styles.pill, focused ? { backgroundColor: p.lavender } : null]}>
              <Icon size={22} color={color} />
            </View>
            <Txt variant="caption" color={color} weight={focused ? 'semibold' : 'medium'} style={styles.label}>
              {meta.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props: TabBarProps) => <TabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="themes" />
      <Tabs.Screen name="rules" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 64 },
  pill: { width: 52, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 11 },
});
