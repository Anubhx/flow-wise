import { useCallback, useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { ClerkProvider, ClerkLoaded, useAuth, useUser } from '@clerk/clerk-expo';
import * as SecureStore from 'expo-secure-store';
import { 
  Syne_600SemiBold
} from '@expo-google-fonts/syne';
import { 
  DMSans_400Regular, 
  DMSans_500Medium 
} from '@expo-google-fonts/dm-sans';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';

import { COLORS } from '@/constants';
import { migrateDb } from '@/db/migrations';
import { useAuthStore } from '@/store/useAuthStore';
import ErrorState from '@/components/ui/ErrorState';
import { clearDeviceData } from '@/services/signOut';
import { authRedirect, isOtherAccountsData } from '@/utils/authRoute';
import DemoBridge from '@/demo/Bridge'; // web showcase only; renders null on native

/** Token cache for Clerk using Expo SecureStore */
const tokenCache = {
  async getToken(key: string) {
    try {
      const item = await SecureStore.getItemAsync(key);
      if (item) return item;
      return null;
    } catch (error) {
      console.error('clerk tokenCache error', error);
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      return SecureStore.setItemAsync(key, value);
    } catch (err) {
      return;
    }
  },
};

/**
 * True once the saved onboarding flag has been read from storage. Until then it
 * reads as false, which would send finished users back into setup on every launch.
 */
function useStoreHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useAuthStore.persist.hasHydrated());
  useEffect(() => {
    const stop = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAuthStore.persist.hasHydrated()) setHydrated(true);
    return stop;
  }, []);
  return hydrated;
}

/**
 * Sends people to Welcome, setup or the app (rules in utils/authRoute.ts), and makes
 * sure nobody is shown data another account left on this device.
 */
function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { user } = useUser();
  const db = useSQLiteContext();
  const segments = useSegments();
  const router = useRouter();
  const { hasCompletedOnboarding: onboarded, ownerId, profile, setOwner, reset } = useAuthStore();
  const [clearFailed, setClearFailed] = useState(false);

  // The email is only needed to judge data saved before owners were recorded
  const userKnown = !isSignedIn || (!!userId && (!!ownerId || !!user));
  const ready = useStoreHydrated() && isLoaded && userKnown;
  const mismatch = ready && !!isSignedIn && !!userId && isOtherAccountsData({
    ownerId, savedEmail: profile?.email, userId, email: user?.primaryEmailAddress?.emailAddress,
  });

  const clearOther = useCallback(async () => {
    setClearFailed(false);
    try {
      await clearDeviceData(db);
      reset();
      if (userId) setOwner(userId);
    } catch (e) {
      console.warn('Clearing the previous account failed', e);
      setClearFailed(true);
    }
  }, [db, reset, setOwner, userId]);

  useEffect(() => {
    if (!ready || !isSignedIn || !userId) return;
    if (mismatch) clearOther();
    else if (!ownerId) setOwner(userId);
  }, [ready, isSignedIn, userId, ownerId, mismatch, clearOther, setOwner]);

  useEffect(() => {
    if (!ready || mismatch) return;
    const target = authRedirect({ segments, isSignedIn: !!isSignedIn, onboarded });
    if (target) router.replace(target);
  }, [ready, mismatch, isSignedIn, onboarded, segments, router]);

  if (!ready || mismatch) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.background, justifyContent: 'center' }}>
        {clearFailed
          ? <ErrorState what="Your account" onRetry={clearOther} />
          : <ActivityIndicator color={COLORS.primary} size="large" />}
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;
  
  const [fontsLoaded] = useFonts({
    Syne_600SemiBold,
    DMSans_400Regular,
    DMSans_500Medium,
  });

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: COLORS.background }} />;
  }

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <ClerkLoaded>
        <SQLiteProvider databaseName="flowwise.db" onInit={migrateDb}>
          <AuthGate>
            <StatusBar style="light" />
            <DemoBridge />
            <Stack 
              screenOptions={{ 
                headerShown: false,
                contentStyle: { backgroundColor: COLORS.background }
              }}
            >
              <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
              <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
              <Stack.Screen
                name="expense"
                options={{ presentation: 'transparentModal', animation: 'none', contentStyle: { backgroundColor: 'transparent' } }}
              />
              <Stack.Screen name="goal" options={{ presentation: 'modal' }} />
              <Stack.Screen name="transaction" />
              <Stack.Screen name="profile" />
            </Stack>
          </AuthGate>
        </SQLiteProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}

