import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MatchEngine } from '@/features/match/MatchEngine';
import { prepareBackgroundAlerts } from '@/services/backgroundAlerts';
import { useIsDark, usePalette } from '@/ui/appearance';
import { FeedbackHost } from '@/ui/FeedbackHost';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });
  const isDark = useIsDark();
  const p = usePalette();
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  useEffect(() => {
    prepareBackgroundAlerts();
  }, []);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: p.backgroundMiddle },
            animation: 'slide_from_right',
          }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="match/[id]/card/[cardId]" options={{ animation: 'fade_from_bottom', gestureEnabled: false }} />
          <Stack.Screen name="match/[id]/live/[cardId]" options={{ animation: 'fade', gestureEnabled: false }} />
        </Stack>
        <MatchEngine />
        <FeedbackHost />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
