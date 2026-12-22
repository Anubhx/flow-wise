import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SQLiteDatabase } from 'expo-sqlite';
import { wipeAllData } from '@/db/migrations';
import { cancelAllNotifications } from '@/services/notifications';
import { useAuthStore } from '@/store/useAuthStore';

/** Removes everything stored for the current person: money, goals, reminders and caches. */
export async function clearDeviceData(db: SQLiteDatabase) {
  await cancelAllNotifications();
  await wipeAllData(db);
  const keys = (await AsyncStorage.getAllKeys()).filter(k => k.startsWith('@flowwise/'));
  await AsyncStorage.multiRemove(keys);
}

/**
 * Asks first, then clears this device and signs out. All data is local, so it is
 * wiped to keep the next account from seeing this person's money, budgets or goals.
 */
export function confirmSignOut(db: SQLiteDatabase, signOut: () => Promise<unknown>, onDone: () => void) {
  Alert.alert(
    'Sign Out',
    'Signing out removes your expenses, budgets and goals from this device. Continue?',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          try {
            await clearDeviceData(db);
            await signOut();
            // After signing out: a signed-in user with no setup is sent back to it
            useAuthStore.getState().reset();
          } catch (e) {
            console.error('Sign out failed', e);
            Alert.alert('Error', 'Could not sign out. Please try again.');
            return;
          }
          onDone();
        },
      },
    ]
  );
}
