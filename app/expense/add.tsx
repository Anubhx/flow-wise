import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Keyboard, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import * as Haptics from 'expo-haptics';
import Calendar from '@/components/expense/Calendar';
import CategoryPicker from '@/components/expense/CategoryPicker';
import { categoryLabel, dayLabel, type Transaction } from '@/components/transactions/TransactionRow';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import ErrorState from '@/components/ui/ErrorState';
import Icon from '@/components/ui/Icon';
import Sheet from '@/components/ui/Sheet';
import { ANIMATION, CATEGORIES, COLORS, CURRENCY, EXPENSE_CATEGORIES, INCOME_CATEGORIES, RADIUS, SPACING, TYPE } from '@/constants';
import { getCategoryBudgets } from '@/db/queries';
import { notify } from '@/services/notifications';
import { parseAmount, shareOf } from '@/utils/amount';
import { limitEffect } from '@/utils/plan';

type Kind = 'expense' | 'income';
const OPTIONS = {
  expense: EXPENSE_CATEGORIES,
  income: INCOME_CATEGORIES.flatMap(id => CATEGORIES.filter(c => c.id === id)),
};
const SPLITS = [1, 2, 3, 4, 5];

/** The given day at the present time of day, so same-day entries keep their order. */
function atNow(day: Date): string {
  const now = new Date();
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), now.getHours(), now.getMinutes(), now.getSeconds()).toISOString();
}
function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

/** Bottom sheet for logging or editing a transaction. */
export default function AddTransactionSheet() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editId = id ? Number(id) : null;

  const [kind, setKind] = useState<Kind>('expense');
  const [amountText, setAmountText] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [date, setDate] = useState<string | null>(null); // null: the moment it is saved
  const [picking, setPicking] = useState(false);
  const [people, setPeople] = useState(1);
  const [loaded, setLoaded] = useState({ amount: '', note: '' }); // set once, when editing
  const [budgets, setBudgets] = useState<Awaited<ReturnType<typeof getCategoryBudgets>> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ field: 'amount' | 'category' | 'save'; text: string } | null>(null);

  const scroll = useRef<ScrollView>(null);
  const amountInput = useRef<TextInput>(null);

  const load = useCallback(async () => {
    setLoadFailed(false);
    // Limits only add a hint, so logging still works without them
    getCategoryBudgets(db, editId ?? -1).then(setBudgets).catch(e => console.warn('Limits unavailable', e));
    if (editId === null) return;
    try {
      const tx = await db.getFirstAsync<Transaction>('SELECT * FROM transactions WHERE id = ?', [editId]);
      if (!tx) throw new Error(`No transaction ${editId}`);
      const amount = String(tx.amount / 100);
      setKind(tx.type);
      setCategory(tx.category);
      setNote(tx.note ?? '');
      setAmountText(amount);
      setLoaded({ amount, note: tx.note ?? '' });
      setDate(tx.transaction_date);
    } catch (e) {
      console.warn('Transaction did not load', e);
      setLoadFailed(true);
    }
  }, [db, editId]);
  useEffect(() => { load(); }, [load]);

  // Ready to type once the sheet has arrived
  useEffect(() => {
    if (editId !== null) return;
    const t = setTimeout(() => amountInput.current?.focus(), ANIMATION.duration.move);
    return () => clearTimeout(t);
  }, [editId]);

  // The calendar and the share line open below the fold; bring them into view
  const revealEnd = () => setTimeout(() => scroll.current?.scrollToEnd(), 50);

  const total = parseAmount(amountText);
  const splitting = kind === 'expense' && people > 1;
  const amountPaise = total === null ? 0 : splitting ? shareOf(total, people) : total;

  const limit = (category && budgets?.limits[category]) || 0;
  const spentBefore = (category && budgets?.spent[category]) || 0;
  const effect = kind === 'expense' ? limitEffect(spentBefore, amountPaise, limit) : null;
  const effectText = effect && category && (effect.kind === 'over'
    ? `${CURRENCY.format(-effect.leftPaise)} over your ${CURRENCY.format(limit)} ${categoryLabel(category)} limit`
    : `Leaves ${CURRENCY.format(effect.leftPaise)} of your ${CURRENCY.format(limit)} ${categoryLabel(category)} limit`);

  const save = async (close: () => void) => {
    if (total === null) {
      setError({ field: 'amount', text: amountText.trim() ? 'Enter an amount up to ₹10,00,000.' : 'Enter an amount.' });
      scroll.current?.scrollTo({ y: 0 });
      amountInput.current?.focus();
      return;
    }
    if (!category) {
      setError({ field: 'category', text: 'Pick a category.' });
      Keyboard.dismiss();
      return;
    }
    setSaving(true);
    try {
      const when = date ?? new Date().toISOString();
      if (editId !== null) {
        await db.runAsync(
          'UPDATE transactions SET amount = ?, category = ?, note = ?, type = ?, transaction_date = ? WHERE id = ?',
          [amountPaise, category, note.trim(), kind, when, editId]
        );
      } else {
        await db.runAsync(
          'INSERT INTO transactions (amount, category, note, transaction_date, type) VALUES (?, ?, ?, ?, ?)',
          [amountPaise, category, note.trim(), when, kind]
        );
      }
    } catch (e) {
      console.warn('Saving failed', e);
      setSaving(false);
      setError({ field: 'save', text: "This wasn't saved. Try again." });
      return;
    }

    Keyboard.dismiss();
    const over = effect?.kind === 'over';
    Haptics.notificationAsync(over ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success);
    AccessibilityInfo.announceForAccessibility(`${kind === 'income' ? 'Income' : 'Expense'} saved`);
    // Notify only when this expense is the one that crosses the line
    if (editId === null && effect && effectText && effect.kind !== limitEffect(0, spentBefore, limit)?.kind) {
      notify('spendingAlerts', over ? `${categoryLabel(category)} limit passed` : `${categoryLabel(category)} is near its limit`, effectText);
    }
    close();
  };

  const day = date ? dayLabel(date) : 'today';
  const otherDay = day !== 'today' && day !== 'yesterday';
  const title = `${editId !== null ? 'Edit' : 'Add'} ${kind}`;

  return (
    <Sheet onClosed={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}>
      {close => (
        <>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">{title}</Text>
            <TouchableOpacity style={styles.close} onPress={close} accessibilityRole="button" accessibilityLabel="Close">
              <Icon name="close" color={COLORS.textPrimary} size={24} />
            </TouchableOpacity>
          </View>

          {loadFailed ? <ErrorState what="This transaction" onRetry={load} /> : (
            <>
              <ScrollView
                ref={scroll}
                style={styles.scroll}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.kinds} accessibilityRole="radiogroup" accessibilityLabel="Type">
                  {(['expense', 'income'] as Kind[]).map(k => (
                    <TouchableOpacity
                      key={k}
                      style={[styles.kind, kind === k && styles.kindSelected]}
                      onPress={() => { if (k !== kind) { setKind(k); setCategory(null); setError(null); } }}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: kind === k }}
                    >
                      <Text style={[styles.kindText, kind === k && styles.kindTextSelected]}>
                        {k === 'expense' ? 'Expense' : 'Income'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Section title="Amount">
                  <View style={[styles.amountBox, error?.field === 'amount' && styles.fieldError]}>
                    <Text style={styles.rupee} maxFontSizeMultiplier={1.2}>₹</Text>
                    <TextInput
                      ref={amountInput}
                      testID="sheet.amount"
                      style={styles.amount}
                      // Uncontrolled, with a default that never changes while typing: React Native
                      // writes a changed one into the field, which can drop what was typed meanwhile
                      key={`amount-${loaded.amount}`}
                      defaultValue={loaded.amount}
                      onChangeText={t => { setAmountText(t); setError(null); }}
                      placeholder="0"
                      placeholderTextColor={COLORS.textTertiary}
                      keyboardType="decimal-pad"
                      maxLength={12}
                      maxFontSizeMultiplier={1.2}
                      accessibilityLabel="Amount in rupees"
                    />
                  </View>
                  {error?.field === 'amount'
                    ? <Text style={styles.error} accessibilityLiveRegion="polite">{error.text}</Text>
                    : effectText
                      ? <Text style={[styles.hint, effect?.kind === 'over' ? styles.over : styles.near]} accessibilityLiveRegion="polite">{effectText}</Text>
                      : null}
                </Section>

                <Section title="Category">
                  <CategoryPicker
                    options={OPTIONS[kind]}
                    value={category}
                    onChange={c => { setCategory(c); setError(null); Keyboard.dismiss(); }}
                  />
                  {error?.field === 'category' && <Text style={styles.error} accessibilityLiveRegion="polite">{error.text}</Text>}
                </Section>

                <Section title="Description">
                  <TextInput
                    style={styles.note}
                    key={`note-${loaded.note}`}
                    defaultValue={loaded.note}
                    onChangeText={setNote}
                    onEndEditing={e => setNote(e.nativeEvent.text)}
                    placeholder={kind === 'income' ? 'e.g. Logo project' : 'e.g. Dinner with friends'}
                    placeholderTextColor={COLORS.textTertiary}
                    maxLength={100}
                    returnKeyType="done"
                    accessibilityLabel="Description, optional"
                  />
                </Section>

                <Section title="Date">
                  <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Date">
                    <Chip label="Today" selected={!picking && day === 'today'} onPress={() => { setDate(null); setPicking(false); }} />
                    <Chip label="Yesterday" selected={!picking && day === 'yesterday'} onPress={() => { setDate(atNow(daysAgo(1))); setPicking(false); }} />
                    <Chip
                      label={otherDay ? day : 'Pick'}
                      icon="calendar"
                      selected={picking || otherDay}
                      onPress={() => { Keyboard.dismiss(); if (!picking) revealEnd(); setPicking(!picking); }}
                      accessibilityLabel={otherDay ? `${day}, pick another date` : 'Pick a date'}
                    />
                  </View>
                  {picking && (
                    <Calendar
                      value={date ? new Date(date) : new Date()}
                      onPick={d => { setDate(atNow(d)); setPicking(false); }}
                    />
                  )}
                </Section>

                {/* An edited entry already holds just your share */}
                {kind === 'expense' && editId === null && (
                  <Section title="Split">
                    <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Split between">
                      {SPLITS.map(n => (
                        <Chip
                          key={n}
                          label={n === 1 ? 'Just me' : String(n)}
                          selected={people === n}
                          onPress={() => { Keyboard.dismiss(); setPeople(n); if (n > 1) revealEnd(); }}
                          accessibilityLabel={n === 1 ? 'Just me' : `${n} people`}
                        />
                      ))}
                    </View>
                    {splitting && (
                      <Text style={styles.hint} accessibilityLiveRegion="polite">
                        {total === null
                          ? `Split equally between ${people} people. Only your share is saved.`
                          : `Your share is ${CURRENCY.format(amountPaise)} of ${CURRENCY.format(total)}. Only your share is saved.`}
                      </Text>
                    )}
                  </Section>
                )}
              </ScrollView>

              {error?.field === 'save' && <Text style={styles.error} accessibilityLiveRegion="assertive">{error.text}</Text>}
              <Button
                testID="sheet.save"
                label={editId !== null ? 'Save changes' : `Save ${kind}`}
                busy={saving}
                onPress={() => save(close)}
                style={styles.save}
              />
            </>
          )}
        </>
      )}
    </Sheet>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={styles.label}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { ...TYPE.title, color: COLORS.textPrimary },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -SPACING.sm },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: SPACING.lg, paddingTop: SPACING.xxs, paddingBottom: SPACING.md },
  kinds: { flexDirection: 'row', padding: SPACING.xxs, borderRadius: RADIUS.pill, backgroundColor: COLORS.surfaceElevated },
  kind: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.pill },
  kindSelected: { backgroundColor: COLORS.surfacePressed },
  kindText: { ...TYPE.bodyStrong, color: COLORS.textSecondary },
  kindTextSelected: { color: COLORS.textPrimary },
  label: { ...TYPE.bodyStrong, color: COLORS.textPrimary, marginBottom: SPACING.xs },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderControl,
    backgroundColor: COLORS.surfaceElevated,
  },
  rupee: { fontFamily: TYPE.bodyStrong.fontFamily, fontSize: 32, color: COLORS.textPrimary },
  amount: {
    flex: 1,
    minWidth: 0,
    minHeight: 60,
    fontFamily: TYPE.bodyStrong.fontFamily,
    fontSize: 32,
    color: COLORS.textPrimary,
  },
  fieldError: { borderColor: COLORS.danger },
  error: { ...TYPE.small, color: COLORS.danger, marginTop: SPACING.xs },
  hint: { ...TYPE.small, color: COLORS.textSecondary, marginTop: SPACING.xs },
  near: { color: COLORS.warning },
  over: { color: COLORS.danger },
  note: {
    minHeight: 52,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderControl,
    backgroundColor: COLORS.surfaceElevated,
    fontFamily: TYPE.body.fontFamily,
    fontSize: TYPE.body.fontSize,
    color: COLORS.textPrimary,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  save: { marginTop: SPACING.xs },
});
