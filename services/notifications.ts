import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NOTIFICATION, STORAGE_KEYS } from '@/constants';

export type NotificationPrefs = typeof NOTIFICATION.defaults;
type PrefKey = 'spendingAlerts' | 'goalMilestones' | 'weeklyInsight';

const WEEKLY_ID = 'flowwise-weekly-insight';
const CHANNEL_ID = 'flowwise-default';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function getPrefs(): Promise<NotificationPrefs> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATION_PREFS);
    if (raw) return { ...NOTIFICATION.defaults, ...JSON.parse(raw) };
  } catch (_) {}
  return NOTIFICATION.defaults;
}

async function ensureChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'FlowWise',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

/** Ask for OS permission if not yet decided. Returns whether notifications are allowed. */
export async function ensurePermission(): Promise<boolean> {
  try {
    await ensureChannel();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    const req = await Notifications.requestPermissionsAsync();
    return req.granted;
  } catch (_) {
    return false;
  }
}

function inQuietHours(): boolean {
  const h = new Date().getHours();
  const { start, end } = NOTIFICATION.quietHours;
  return start > end ? h >= start || h < end : h >= start && h < end;
}

/** Fire an immediate local notification if the matching preference is on. */
export async function notify(kind: PrefKey, title: string, body: string) {
  try {
    const prefs = await getPrefs();
    if (!prefs[kind]) return;
    if (prefs.quietHours && inQuietHours()) return;
    const current = await Notifications.getPermissionsAsync();
    if (!current.granted) return;
    await ensureChannel();
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: Platform.OS === 'android' ? { channelId: CHANNEL_ID } : null,
    });
  } catch (e) {
    console.warn('[notify] failed', e);
  }
}

/** (Re)schedule or cancel the Sunday-evening weekly insight reminder. */
export async function syncWeeklyInsight() {
  try {
    await Notifications.cancelScheduledNotificationAsync(WEEKLY_ID).catch(() => {});
    const prefs = await getPrefs();
    if (!prefs.weeklyInsight) return;
    const current = await Notifications.getPermissionsAsync();
    if (!current.granted) return;
    await ensureChannel();
    await Notifications.scheduleNotificationAsync({
      identifier: WEEKLY_ID,
      content: {
        title: 'Your week in money 🧠',
        body: 'Check in on your Money Mood score and this week\'s insights.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 1, // Sunday
        hour: 19,
        minute: 0,
        channelId: CHANNEL_ID,
      },
    });
  } catch (e) {
    console.warn('[syncWeeklyInsight] failed', e);
  }
}

export async function cancelAllNotifications() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (_) {}
}
