/**
 * Web demo stand-in for @clerk/clerk-expo. Any credentials "work"; the demo
 * user is Aarav. Only used for the web showcase build (see metro.config.js).
 */
import React, { useSyncExternalStore } from 'react';
import { getDemoDb } from './db';
import { seedIfEmpty } from './seed';

let signedIn = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const snap = () => signedIn;
export async function demoSetSignedIn(v: boolean) {
  if (v) await seedIfEmpty(await getDemoDb());
  signedIn = v;
  listeners.forEach(l => l());
}
/** Exposed for the showcase bridge (jump to a screen while signed in). */
export const demoIsSignedIn = () => signedIn;

const user = {
  firstName: 'Aarav',
  lastName: 'Mehta',
  fullName: 'Aarav Mehta',
  imageUrl: undefined as string | undefined,
  primaryEmailAddress: { emailAddress: 'aarav@example.com' },
  update: async () => {},
  setProfileImage: async () => {},
};

export const ClerkProvider = ({ children }: any) => <>{children}</>;
export const ClerkLoaded = ({ children }: any) => <>{children}</>;

export function useAuth() {
  const isSignedIn = useSyncExternalStore(subscribe, snap);
  return { isLoaded: true, isSignedIn, userId: isSignedIn ? 'demo' : null };
}
export function useUser() {
  const isSignedIn = useSyncExternalStore(subscribe, snap);
  return { isLoaded: true, isSignedIn, user: isSignedIn ? user : null };
}
export function useClerk() {
  return { signOut: async () => demoSetSignedIn(false) };
}

const setActive = async (_: any) => demoSetSignedIn(true);
const done = { status: 'complete', createdSessionId: 'demo' };

export function useSignIn() {
  return {
    isLoaded: true,
    setActive,
    signIn: {
      create: async () => done,
      attemptFirstFactor: async () => done,
    },
  };
}
export function useSignUp() {
  return {
    isLoaded: true,
    setActive,
    signUp: {
      create: async () => ({}),
      prepareEmailAddressVerification: async () => ({}),
      attemptEmailAddressVerification: async () => done,
    },
  };
}
export function useOAuth(_: any) {
  return { startOAuthFlow: async () => ({ createdSessionId: 'demo', setActive }) };
}
