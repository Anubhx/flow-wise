import { Redirect } from 'expo-router';
import { useAuth } from '@clerk/clerk-expo';
import { useAuthStore } from '@/store/useAuthStore';

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth();
  const { hasCompletedOnboarding } = useAuthStore();

  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href="/(auth)/sign-in" />;
  if (!hasCompletedOnboarding) return <Redirect href="/(auth)/profile" />;
  return <Redirect href="/(tabs)" />;
}
