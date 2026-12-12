import { View, Text, TouchableOpacity, StyleSheet, TextInput, ScrollView, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import * as Haptics from 'expo-haptics';
import { notify } from '@/services/notifications';
import { monthStartISO, nextMonthStartISO } from '@/utils/date';

type TxType = 'expense' | 'income';
const INCOME_OPTIONS = [
  { id: 'salary', label: 'Salary', icon: '💼', color: '#2AFFD6' },
  { id: 'freelance', label: 'Freelance', icon: '🧑‍💻', color: '#5B9BFF' },
  { id: 'gift', label: 'Gift', icon: '🎁', color: '#A78BFF' },
  { id: 'other', label: 'Other', icon: '📦', color: '#8B8FA8' },
];
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, EXPENSE_CATEGORIES, CURRENCY, STRINGS, BUDGET } from '@/constants';

export default function AddExpenseScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;
  const [originalDate, setOriginalDate] = useState<string | null>(null);
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [type, setType] = useState<TxType>('expense');
  const options = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_OPTIONS;

  useEffect(() => {
    if (!id) return;
    db.getFirstAsync<any>(`SELECT * FROM transactions WHERE id = ?`, [Number(id)]).then(t => {
      if (!t) return;
      setType(t.type === 'income' ? 'income' : 'expense');
      setCategory(t.category);
      setNote(t.note ?? '');
      setAmountStr(String(t.amount / 100));
      setOriginalDate(t.transaction_date);
    });
  }, [id]);

  const MAX_PAISE = 100000000; // 10,00,000 rupees in paise

  const handlePressNumpad = (key: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (key === 'backspace') {
      setAmountStr(s => s.slice(0, -1));
    } else if (key === '.') {
      if (!amountStr.includes('.')) {
        setAmountStr(s => s + (s.length === 0 ? '0.' : '.'));
      }
    } else {
      // If adding this digit exceeds the limit, block it
      const newStr = amountStr + key;
      const numRupees = parseFloat(newStr);
      if (numRupees * 100 > MAX_PAISE) return;
      
      // Limit to 2 decimal places
      if (amountStr.includes('.')) {
        const decimalPart = amountStr.split('.')[1];
        if (decimalPart && decimalPart.length >= 2) return;
      }
      
      setAmountStr(newStr);
    }
  };

  const handleSave = async () => {
    const amountRupees = parseFloat(amountStr) || 0;
    const amountPaise = Math.round(amountRupees * 100);

    if (amountPaise <= 0 || !category) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (type === 'income') {
      await performSave(amountPaise);
      return;
    }

    // Check this month's spend in the category against the user's real limit.
    try {
      const limitRow = await db.getFirstAsync<{ monthly_limit: number }>(
        `SELECT monthly_limit FROM budget_categories WHERE category = ?`,
        [category]
      );
      const limit = limitRow?.monthly_limit ?? 0;

      if (limit > 0) {
        const spent = await db.getFirstAsync<{ total: number | null }>(
          `SELECT SUM(amount) as total FROM transactions
           WHERE category = ? AND type = 'expense' AND transaction_date >= ? AND transaction_date < ? AND id != ?`,
          [category, monthStartISO(), nextMonthStartISO(), isEdit ? Number(id) : -1]
        );
        const before = spent?.total ?? 0;
        const after = before + amountPaise;
        const label = EXPENSE_CATEGORIES.find(c => c.id === category)?.label ?? category;

        if (after > limit || (before < limit * BUDGET.alertThresholds.warning && after >= limit * BUDGET.alertThresholds.warning)) {
          const over = after > limit;
          Alert.alert(
            over ? '⚠️ Over budget' : '⚠️ Nearing your limit',
            over
              ? `This takes ${label} to ${CURRENCY.format(after)} — ${CURRENCY.format(after - limit)} over your ${CURRENCY.format(limit)} monthly limit.`
              : `This takes ${label} to ${Math.round((after / limit) * 100)}% of your ${CURRENCY.format(limit)} monthly limit.`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Save anyway', onPress: () => performSave(amountPaise) },
            ]
          );
          return;
        }
      }
      await performSave(amountPaise);
    } catch (e) {
      console.error('Failed to check budget', e);
      await performSave(amountPaise);
    }
  };

  const notifyIfBudgetCrossed = async (amountPaise: number) => {
    try {
      const limitRow = await db.getFirstAsync<{ monthly_limit: number }>(
        `SELECT monthly_limit FROM budget_categories WHERE category = ?`, [category]
      );
      const limit = limitRow?.monthly_limit ?? 0;
      if (limit <= 0) return;
      const row = await db.getFirstAsync<{ total: number | null }>(
        `SELECT SUM(amount) as total FROM transactions
         WHERE category = ? AND type = 'expense' AND transaction_date >= ? AND transaction_date < ?`,
        [category, monthStartISO(), nextMonthStartISO()]
      );
      const after = row?.total ?? 0;
      const before = after - amountPaise;
      const label = EXPENSE_CATEGORIES.find(c => c.id === category)?.label ?? category;
      if (before <= limit && after > limit) {
        notify('spendingAlerts', `${label} budget exceeded`, `You're over your ${CURRENCY.format(limit)} ${label} limit this month.`);
      } else if (before < limit * BUDGET.alertThresholds.warning && after >= limit * BUDGET.alertThresholds.warning) {
        notify('spendingAlerts', `${label} budget at ${Math.round((after / limit) * 100)}%`, `You've used most of your ${label} budget this month.`);
      }
    } catch (_) {}
  };

  const performSave = async (amountPaise: number) => {
    try {
      if (isEdit) {
        await db.runAsync(
          `UPDATE transactions SET amount = ?, category = ?, note = ?, type = ? WHERE id = ?`,
          [amountPaise, category, note.trim(), type, Number(id)]
        );
        router.back();
        return;
      }
      await db.runAsync(
        `INSERT INTO transactions (amount, category, note, transaction_date, type) VALUES (?, ?, ?, ?, ?)`,
        [amountPaise, category, note.trim(), new Date().toISOString(), type]
      );
      if (type === 'expense') notifyIfBudgetCrossed(amountPaise);
      router.replace({ pathname: '/expense/success', params: { type } });
    } catch (e) {
      console.error('Failed to add transaction', e);
      Alert.alert('Error', 'Could not save this transaction. Please try again.');
    }
  };

  const isValid = parseFloat(amountStr) > 0 && category !== null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{isEdit ? 'Edit Transaction' : type === 'expense' ? STRINGS.expense.addTitle : 'Add Income'}</Text>
        <View style={{width: 32}} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={{ flexDirection: 'row', alignSelf: 'center', backgroundColor: COLORS.surfaceElevated, borderRadius: 999, padding: 4, marginBottom: 8 }}>
          {(['expense', 'income'] as TxType[]).map(t => (
            <TouchableOpacity
              key={t}
              onPress={() => { setType(t); setCategory(null); }}
              style={{ paddingHorizontal: 20, paddingVertical: 8, borderRadius: 999, backgroundColor: type === t ? (t === 'expense' ? COLORS.danger : COLORS.primary) : 'transparent' }}
            >
              <Text style={{ fontFamily: FONTS.bodyMedium, color: type === t ? COLORS.background : COLORS.textSecondary }}>
                {t === 'expense' ? 'Expense' : 'Income'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.amountDisplay}>
          <Text style={styles.currencyPrefix}>₹</Text>
          <Text style={[styles.amountText, !amountStr && styles.amountTextPlaceholder]}>
            {amountStr || '0'}
          </Text>
          <View style={styles.blinkingCursor} />
        </View>

        <Text style={styles.dateTimeSubtext}>{(originalDate ? new Date(originalDate) : new Date()).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {options.map(c => {
            const isSelected = category === c.id;
            return (
              <TouchableOpacity
                key={c.id}
                style={[
                  styles.categoryChip,
                  isSelected && { backgroundColor: c.color, borderColor: c.color }
                ]}
                onPress={() => setCategory(c.id)}
              >
                <Text style={styles.categoryIcon}>{c.icon}</Text>
                <Text style={[styles.categoryLabel, isSelected && styles.categoryLabelSelected]}>{c.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.noteContainer}>
          <TextInput
            style={styles.noteInput}
            placeholder={STRINGS.expense.noteOptional}
            placeholderTextColor={COLORS.textTertiary}
            value={note}
            onChangeText={setNote}
            maxLength={100}
          />
        </View>

      </ScrollView>

      <View style={styles.keyboardArea}>
        <View style={styles.numpad}>
          {[
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9'],
            ['.', '0', 'backspace']
          ].map((row, rIdx) => (
            <View key={rIdx} style={styles.numRow}>
              {row.map(key => (
                <TouchableOpacity key={key} style={styles.numKey} onPress={() => handlePressNumpad(key)}>
                  {key === 'backspace' ? (
                    <Text style={styles.numText}>⌫</Text>
                  ) : (
                    <Text style={styles.numText}>{key}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>

        <TouchableOpacity 
          style={[styles.saveButton, !isValid && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!isValid}
        >
          <Text style={styles.saveButtonText}>{isEdit ? 'Save Changes' : type === 'expense' ? STRINGS.expense.addButton : 'Add Income'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.screenTop,
    paddingBottom: SPACING.md,
  },
  backButton: { padding: SPACING.xs },
  backIcon: { color: COLORS.textPrimary, fontSize: 24 },
  title: {
    fontFamily: FONTS.displayMedium,
    fontSize: FONT_SIZE.h3,
    color: COLORS.textPrimary,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  amountDisplay: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.xxxl,
    paddingHorizontal: SPACING.screenHorizontal,
  },
  currencyPrefix: {
    fontFamily: FONTS.displayBold,
    fontSize: 48,
    color: COLORS.textSecondary,
    marginRight: SPACING.xs,
  },
  amountText: {
    fontFamily: FONTS.displayBold,
    fontSize: 56,
    color: COLORS.textPrimary,
  },
  amountTextPlaceholder: {
    color: COLORS.textTertiary,
  },
  blinkingCursor: {
    width: 3,
    height: 48,
    backgroundColor: COLORS.primary,
    marginLeft: SPACING.xs,
  },
  dateTimeSubtext: {
    textAlign: 'center',
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    marginBottom: SPACING.xxxl,
  },
  categoryScroll: {
    paddingHorizontal: SPACING.screenHorizontal,
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
    alignItems: 'center',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  categoryIcon: {
    marginRight: SPACING.xs,
    fontSize: 16,
  },
  categoryLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
  },
  categoryLabelSelected: {
    color: COLORS.background,
  },
  noteContainer: {
    paddingHorizontal: SPACING.screenHorizontal,
    marginBottom: SPACING.md,
  },
  noteInput: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  keyboardArea: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: SPACING.huge,
    paddingTop: SPACING.lg,
  },
  numpad: {
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  numRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  numKey: {
    width: '30%',
    aspectRatio: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  numText: {
    fontFamily: FONTS.displayMedium,
    fontSize: FONT_SIZE.h2,
    color: COLORS.textPrimary,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: COLORS.surfaceHover,
  },
  saveButtonText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.background,
  }
});
