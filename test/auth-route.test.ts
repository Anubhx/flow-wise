import { authRedirect, isOtherAccountsData } from '@/utils/authRoute';

const go = (path: string, isSignedIn: boolean, onboarded: boolean) =>
  authRedirect({ segments: path ? path.split('/') : [], isSignedIn, onboarded });
const APP = ['', '(tabs)', 'profile', 'expense/add', 'transaction/all'];
const ENTRY = ['(auth)', '(auth)/sign-in', '(auth)/sign-up', '(auth)/verify', '(auth)/forgot', '(auth)/features'];
const SETUP = ['(auth)/profile', '(auth)/bank', '(auth)/budget', '(auth)/done'];

describe('signed out', () => {
  it.each(APP)('goes from "%s" to Welcome', p => expect(go(p, false, false)).toBe('/(auth)'));
  it.each(ENTRY)('stays on %s', p => expect(go(p, false, true)).toBeNull());
});

describe('signed in, setup unfinished', () => {
  it.each([...APP, ...ENTRY])('goes from "%s" to setup', p => expect(go(p, true, false)).toBe('/(auth)/profile'));
  it.each(SETUP)('can move to %s without being sent back', p => expect(go(p, true, false)).toBeNull());
});

describe('fully onboarded', () => {
  it.each([...ENTRY, ...SETUP])('goes from %s to the app', p => expect(go(p, true, true)).toBe('/(tabs)'));
  it.each(APP)('stays on "%s"', p => expect(go(p, true, true)).toBeNull());
});

describe('isOtherAccountsData', () => {
  it('compares the recorded owner', () => {
    expect(isOtherAccountsData({ ownerId: 'a', userId: 'b' })).toBe(true);
    expect(isOtherAccountsData({ ownerId: 'a', userId: 'a', savedEmail: 'x@x', email: 'y@y' })).toBe(false);
  });
  it('falls back to the saved email for older data', () => {
    expect(isOtherAccountsData({ ownerId: null, userId: 'b', savedEmail: 'a@x.com', email: 'b@x.com' })).toBe(true);
    expect(isOtherAccountsData({ ownerId: null, userId: 'b', savedEmail: 'A@x.com', email: 'a@x.com' })).toBe(false);
    expect(isOtherAccountsData({ ownerId: null, userId: 'b' })).toBe(false);
  });
});
