/** Setup steps inside the (auth) group. Everything else there is for signed-out users. */
const SETUP_SCREENS = ['profile', 'bank', 'budget', 'done'];

export type AuthRedirect = '/(auth)' | '/(auth)/profile' | '/(tabs)';

/**
 * Where to send someone from the screen they are on, or null to leave them there.
 *  - signed out: Welcome, unless already on a sign-in or sign-up screen
 *  - signed in, setup unfinished: setup, and free to move between its steps
 *  - signed in, setup finished: the app
 */
export function authRedirect({ segments, isSignedIn, onboarded }: {
  segments: readonly string[];
  isSignedIn: boolean;
  onboarded: boolean;
}): AuthRedirect | null {
  const inAuth = segments[0] === '(auth)';

  if (!isSignedIn) return inAuth ? null : '/(auth)';
  if (onboarded) return inAuth ? '/(tabs)' : null;
  return inAuth && SETUP_SCREENS.includes(segments[1]) ? null : '/(auth)/profile';
}

/**
 * Whether the data on this device was left by a different account. Signing out clears
 * it, but a session can also expire or be revoked, and someone else may sign in next.
 */
export function isOtherAccountsData({ ownerId, savedEmail, userId, email }: {
  ownerId: string | null;
  /** Email in the saved profile, for data from before owners were recorded */
  savedEmail?: string;
  userId: string;
  email?: string;
}): boolean {
  if (ownerId) return ownerId !== userId;
  return !!savedEmail && !!email && savedEmail.toLowerCase() !== email.toLowerCase();
}
