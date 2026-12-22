import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/constants';

interface Profile {
  name: string;
  email?: string;
  persona?: 'first_jobber' | 'freelancer' | 'student';
  avatarUri?: string | null;
  bank?: string;
}

interface AuthState {
  hasCompletedOnboarding: boolean;
  profile: Profile | null;
  /** Account the data on this device belongs to. Null until someone signs in. */
  ownerId: string | null;
  setOwner: (ownerId: string) => void;
  setOnboardingComplete: () => void;
  setProfile: (profile: Profile | null) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      profile: null,
      ownerId: null,
      setOwner: (ownerId) => set({ ownerId }),
      setOnboardingComplete: () => set({ hasCompletedOnboarding: true }),
      setProfile: (profile) => set({ profile }),
      reset: () => set({ hasCompletedOnboarding: false, profile: null, ownerId: null }),
    }),
    {
      name: STORAGE_KEYS.HAS_COMPLETED_ONBOARDING,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
