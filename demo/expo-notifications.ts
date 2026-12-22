/** Web demo: notifications are surfaced to the showcase page as toasts instead of OS banners. */
const post = (title: string, body: string) => {
  try { window.parent?.postMessage({ source: 'flowwise-app', type: 'notification', title, body }, window.location.origin); } catch {}
};
export const AndroidImportance = { DEFAULT: 3 };
export const SchedulableTriggerInputTypes = { WEEKLY: 'weekly' };
export const setNotificationHandler = () => {};
export const setNotificationChannelAsync = async () => {};
export const getPermissionsAsync = async () => ({ granted: true, status: 'granted', canAskAgain: true });
export const requestPermissionsAsync = async () => ({ granted: true, status: 'granted', canAskAgain: true });
export const cancelScheduledNotificationAsync = async () => {};
export const cancelAllScheduledNotificationsAsync = async () => {};
export const scheduleNotificationAsync = async (req: any) => {
  // trigger === null means "fire now"
  if (!req?.trigger) post(req?.content?.title ?? 'FlowWise', req?.content?.body ?? '');
  return 'demo';
};
