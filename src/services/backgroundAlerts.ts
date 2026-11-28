import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { AlertThreshold } from '@/domain/types';
import { t } from '@/i18n/fr';
import { formatThreshold } from '@/i18n/format';

import { VIBRATION_PATTERNS } from './vibrationPatterns';

/**
 * Fallback for when the app goes to background during a timer: silent local
 * notifications that only vibrate. Android binds the vibration pattern to the
 * channel, hence one channel per threshold. Never any sound.
 */

const CHANNEL_PREFIX = 'timer-alerts-';
const THRESHOLDS: AlertThreshold[] = [120, 60, 30, 10, 0];
let channelsReady: Promise<void> | null = null;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function ensureChannels(): Promise<void> {
  if (Platform.OS !== 'android') return Promise.resolve();
  channelsReady ??= Promise.all(
    THRESHOLDS.map((threshold) =>
      Notifications.setNotificationChannelAsync(`${CHANNEL_PREFIX}${threshold}`, {
        name: t.alerts.notificationBody(formatThreshold(threshold)),
        // eslint-disable-next-line import/namespace -- re-exported via `export *`, false positive
        importance: Notifications.AndroidImportance.HIGH,
        sound: null,
        enableVibrate: true,
        vibrationPattern: VIBRATION_PATTERNS[threshold],
      }),
    ),
  ).then(() => undefined);
  return channelsReady;
}

async function hasPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/** Asks for the notification permission early (outside the game flow). */
export async function prepareBackgroundAlerts(): Promise<void> {
  try {
    await ensureChannels();
    await hasPermission();
  } catch (err) {
    console.warn('Background alerts unavailable', err);
  }
}

export async function scheduleBackgroundAlerts(alerts: { threshold: AlertThreshold; at: number }[]): Promise<void> {
  try {
    await cancelBackgroundAlerts();
    const now = Date.now();
    const future = alerts.filter((a) => a.at > now + 500);
    if (future.length === 0 || !(await hasPermission())) return;
    await ensureChannels();
    await Promise.all(
      future.map((a) =>
        Notifications.scheduleNotificationAsync({
          content: {
            title: t.alerts.notificationTitle,
            body: t.alerts.notificationBody(formatThreshold(a.threshold)),
            sound: false,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: a.at,
            channelId: `${CHANNEL_PREFIX}${a.threshold}`,
          },
        }),
      ),
    );
  } catch (err) {
    console.warn('Failed to schedule background alerts', err);
  }
}

export async function cancelBackgroundAlerts(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Nothing scheduled or module unavailable.
  }
}
