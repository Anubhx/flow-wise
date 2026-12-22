/**
 * The real app: its routes, layouts, store and SQL. Only Clerk and the native
 * database driver are stood in for. No demo data is seeded.
 */
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SQLiteDatabase } from 'expo-sqlite';
import { getDemoDb } from '@/demo/db';
import { demoSetSignedIn } from '@/demo/clerk-expo';
import { migrateDb, wipeAllData } from '@/db/migrations';
import { getMonthlyIncome, setMonthlyIncome } from '@/db/queries';
import { useAuthStore } from '@/store/useAuthStore';
import { addTx, setLimits } from './database';

jest.mock('@clerk/clerk-expo', () => jest.requireActual('../demo/clerk-expo'));
jest.mock('expo-sqlite', () => jest.requireActual('../demo/expo-sqlite'));
jest.mock('../demo/seed', () => ({ seedIfEmpty: async () => {} }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));
jest.mock('expo-notifications', () => jest.requireActual('../demo/expo-notifications'));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));

// The first test loads the whole app, which is slow on a cold cache or a busy CI machine
jest.setTimeout(60000);

let db: SQLiteDatabase;
const today = () => new Date().toISOString();

/** renderRouter turns on fake timers, so waiting means moving the clock. */
const settle = () => act(async () => { await jest.advanceTimersByTimeAsync(400); });

async function open(account: { signedIn: boolean; onboarded: boolean; ownerId?: string }) {
  useAuthStore.setState({
    hasCompletedOnboarding: account.onboarded,
    profile: account.onboarded ? { name: 'Test Person' } : null,
    ownerId: account.ownerId ?? null,
  });
  await demoSetSignedIn(account.signedIn);
  renderRouter('./app');
  await settle();
}
const press = async (name: string | RegExp) => {
  fireEvent.press(screen.getByRole('button', { name }));
  await settle();
};

beforeAll(async () => {
  db = (await getDemoDb()) as unknown as SQLiteDatabase;
  await migrateDb(db);
});
afterEach(() => jest.restoreAllMocks());
beforeEach(async () => {
  jest.useRealTimers();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  await wipeAllData(db);
  await AsyncStorage.clear();
});

describe('account states', () => {
  it('signed out: opens on Welcome', async () => {
    await open({ signedIn: false, onboarded: false });
    expect(await screen.findByText('Get started')).toBeTruthy();
  });

  it('signed in, setup unfinished: runs all three steps and then Home', async () => {
    await open({ signedIn: true, onboarded: false });
    expect(await screen.findByText('Step 1 of 3')).toBeTruthy();
    await press('Continue');
    expect(screen.getByText('Step 2 of 3')).toBeTruthy();
    await press(/^Continue with/);
    expect(screen.getByText('Step 3 of 3')).toBeTruthy();
    fireEvent.changeText(screen.getByLabelText('Monthly take-home pay in rupees'), '40000');
    await press("Looks good, let's go");
    await press('Go to Home');
    expect(await screen.findByText('left to spend today')).toBeTruthy();
    expect(await getMonthlyIncome(db)).toBe(4000000);
  });

  it('fully onboarded: opens on Home', async () => {
    await open({ signedIn: true, onboarded: true });
    expect(await screen.findByRole('button', { name: 'Add expense' })).toBeTruthy();
  });
});

describe('data left by another account', () => {
  it('is cleared before the new person sees anything', async () => {
    await setMonthlyIncome(db, 9900000);
    await addTx(db, 777, 'food', today());
    await open({ signedIn: true, onboarded: true, ownerId: 'someone-else' }); // the stand-in user is "demo"
    expect(await screen.findByText('Step 1 of 3')).toBeTruthy();
    expect(await db.getAllAsync('SELECT * FROM transactions')).toEqual([]);
    expect(await getMonthlyIncome(db)).toBe(0);
    expect(useAuthStore.getState().ownerId).toBe('demo');
  });

  it("keeps the same person's data when they sign back in", async () => {
    await setMonthlyIncome(db, 9900000);
    await open({ signedIn: true, onboarded: true, ownerId: 'demo' });
    expect(await screen.findByText('left to spend today')).toBeTruthy();
    expect(await getMonthlyIncome(db)).toBe(9900000);
  });
});

describe('budget states on Home', () => {
  it('on plan: shows what is left', async () => {
    await setMonthlyIncome(db, 4200000);
    await open({ signedIn: true, onboarded: true });
    expect(await screen.findByLabelText(/^₹[\d,]+ left to spend today$/)).toBeTruthy();
  });

  it('over budget: says so in words, and by how much', async () => {
    await setMonthlyIncome(db, 4200000);
    await setLimits(db, { food: 1000 });
    await addTx(db, 1500, 'food', today());
    await open({ signedIn: true, onboarded: true });
    expect(await screen.findByLabelText(/^₹[\d,]+ over for today$/)).toBeTruthy();
    expect(screen.getByText('Food is ₹500 over its ₹1,000 limit')).toBeTruthy();
  });

  it('no income configured: asks for it, then plans the day', async () => {
    await open({ signedIn: true, onboarded: true });
    expect(await screen.findByText('What do you take home each month?')).toBeTruthy();
    await press('Save');
    expect(screen.getByText('Enter an amount above ₹0.')).toBeTruthy();
    fireEvent.changeText(screen.getByLabelText('Monthly take-home pay in rupees'), '42,000');
    await press('Save');
    expect(await screen.findByText('left to spend today')).toBeTruthy();
  });

  it('load failure: offers a retry that works', async () => {
    await setMonthlyIncome(db, 4200000);
    const real = db.getAllAsync.bind(db);
    const read = jest.spyOn(db, 'getAllAsync').mockImplementation(((sql: string, params: any) =>
      sql.includes('FROM transactions') ? Promise.reject(new Error('disk')) : real(sql, params)) as any);
    await open({ signedIn: true, onboarded: true });
    expect(await screen.findByText("Your month didn't load")).toBeTruthy();
    read.mockRestore();
    await press('Try again');
    expect(await screen.findByText('left to spend today')).toBeTruthy();
  });
});

describe('logging an expense', () => {
  it('validates, warns about the limit, saves and returns to an updated Home', async () => {
    await setMonthlyIncome(db, 4200000);
    await setLimits(db, { food: 100 });
    await open({ signedIn: true, onboarded: true });
    await press('Add expense');
    await press('Save expense');
    expect(screen.getByText('Enter an amount.')).toBeTruthy();
    fireEvent.changeText(screen.getByLabelText('Amount in rupees'), '250');
    await press('Save expense');
    expect(screen.getByText('Pick a category.')).toBeTruthy();
    fireEvent.press(screen.getByRole('radio', { name: 'Food' }));
    expect(await screen.findByText('₹150 over your ₹100 Food limit')).toBeTruthy();
    await press('Save expense');
    await waitFor(() => expect(screen.getByText('Food is ₹150 over its ₹100 limit')).toBeTruthy(), { timeout: 3000 });
    const rows = await db.getAllAsync<{ amount: number; category: string }>('SELECT amount, category FROM transactions');
    expect(rows).toEqual([{ amount: 25000, category: 'food' }]);
  });

  it('saves only your share of a split, on the day picked', async () => {
    await setMonthlyIncome(db, 4200000);
    await open({ signedIn: true, onboarded: true });
    await press('Add expense');
    fireEvent.changeText(screen.getByLabelText('Amount in rupees'), '1,000');
    fireEvent.press(screen.getByRole('radio', { name: 'Food' }));
    fireEvent.changeText(screen.getByLabelText('Description, optional'), 'Dinner');
    fireEvent.press(screen.getByRole('radio', { name: 'Yesterday' }));
    fireEvent.press(screen.getByRole('radio', { name: '3 people' }));
    expect(screen.getByText('Your share is ₹333 of ₹1,000. Only your share is saved.')).toBeTruthy();
    await press('Save expense');
    const [row] = await db.getAllAsync<{ amount: number; note: string; transaction_date: string }>('SELECT * FROM transactions');
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(row).toMatchObject({ amount: 33334, note: 'Dinner' });
    expect(new Date(row.transaction_date).toDateString()).toBe(yesterday.toDateString());
  });

  it('keeps a transaction as it was when edited without changes', async () => {
    await setMonthlyIncome(db, 4200000);
    await addTx(db, 640, 'food', '2026-12-05T13:15:00+05:30');
    const [before] = await db.getAllAsync('SELECT * FROM transactions');
    await open({ signedIn: true, onboarded: true });
    fireEvent.press(screen.getByRole('button', { name: /^Food, Expense/ }));
    await settle();
    await press('Edit');
    await settle();
    expect(screen.getByLabelText('Amount in rupees').props.defaultValue).toBe('640');
    await press('Save changes');
    expect((await db.getAllAsync('SELECT * FROM transactions'))[0]).toEqual(before);
  });
});
