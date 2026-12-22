import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { getMonthlyIncome, setMonthlyIncome } from '@/db/queries';
import Icon from '@/components/ui/Icon';
import ScreenHeader from '@/components/ui/ScreenHeader';
import Screen from '@/components/ui/Screen';
import ErrorState from '@/components/ui/ErrorState';
import { useLoad } from '@/hooks/useLoad';
import Button from '@/components/ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, CATEGORIES, EXPENSE_CATEGORIES } from '@/constants';

export default function BudgetEditScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const [budgets, setBudgets] = useState<{ category: string; monthly_limit: number; edited: string }[]>([]);
  const [incomeStr, setIncomeStr] = useState('');
  const [error, setError] = useState('');

  const { data: loaded, failed, reload } = useLoad(async () => {
    const [rows, income] = await Promise.all([
      db.getAllAsync<{ category: string; monthly_limit: number }>(`SELECT category, monthly_limit FROM budget_categories`),
      getMonthlyIncome(db),
    ]);
    setIncomeStr(income > 0 ? String(income / 100) : '');
    // Every expense category is editable, even ones with no limit yet.
    setBudgets(EXPENSE_CATEGORIES.map(c => {
      const limit = rows.find(r => r.category === c.id)?.monthly_limit ?? 0;
      return { category: c.id, monthly_limit: limit, edited: limit > 0 ? String(limit / 100) : '' };
    }));
    return true;
  }, [db]);

  const handleChange = (category: string, value: string) => {
    setBudgets(prev => prev.map(b => b.category === category ? { ...b, edited: value } : b));
  };

  const handleSave = async () => {
    try {
      const incomePaise = Math.round((parseFloat(incomeStr) || 0) * 100);
      await db.withTransactionAsync(async () => {
        await setMonthlyIncome(db, incomePaise);
        for (const b of budgets) {
          const paise = Math.round((parseFloat(b.edited) || 0) * 100);
          if (paise > 0) {
            await db.runAsync(
              `INSERT INTO budget_categories (category, monthly_limit) VALUES (?, ?)
               ON CONFLICT(category) DO UPDATE SET monthly_limit = excluded.monthly_limit`,
              [b.category, paise]
            );
          } else {
            await db.runAsync(`DELETE FROM budget_categories WHERE category = ?`, [b.category]);
          }
        }
      });
      router.back();
    } catch (e) {
      console.warn('Budget save failed', e);
      setError("Your budget wasn't saved. Try again.");
    }
  };

  return (
    <Screen avoidKeyboard>
      <ScreenHeader title="Edit budget" />

      {/* Nothing to edit or save until the current limits are in, or saving would clear them */}
      {failed && <ErrorState what="Your budget" onRetry={reload} />}
      {!failed && loaded && (
      <>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.subtitle}>Set your monthly income and a limit per category. Leave a category blank for no limit.</Text>

        <View style={styles.budgetRow}>
          <View style={styles.catInfo}>
            <Text style={styles.catName}>Monthly income</Text>
            <Text style={styles.catCurrent}>Take-home pay</Text>
          </View>
          <View style={styles.inputBox}>
            <Text style={styles.rupeePrefix}>₹</Text>
            <TextInput
              style={styles.input}
              value={incomeStr}
              onChangeText={setIncomeStr}
              keyboardType="number-pad"
              maxLength={8}
              accessibilityLabel="Monthly take-home pay in rupees"
              placeholder="0"
              placeholderTextColor={COLORS.textTertiary}
            />
          </View>
        </View>

        {budgets.map(b => {
          const cat = CATEGORIES.find(c => c.id === b.category);
          return (
            <View key={b.category} style={styles.budgetRow}>
              <View style={[styles.catIcon, { backgroundColor: cat?.bgColor ?? COLORS.surfaceHover }]}>
                <Icon name={b.category} color={cat?.color ?? COLORS.neutral} />
              </View>
              <View style={styles.catInfo}>
                <Text style={styles.catName}>{cat?.label ?? b.category}</Text>
                {!b.edited && <Text style={styles.catCurrent}>No limit</Text>}
              </View>
              <View style={styles.inputBox}>
                <Text style={styles.rupeePrefix}>₹</Text>
                <TextInput
                  style={styles.input}
                  value={b.edited}
                  onChangeText={v => handleChange(b.category, v)}
                  keyboardType="number-pad"
                  maxLength={7}
                  accessibilityLabel={`${cat?.label ?? b.category} monthly limit in rupees`}
                />
              </View>
            </View>
          );
        })}

      </ScrollView>

      <View style={styles.footer}>
        {error ? <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text> : null}
        <Button label="Save budget" onPress={handleSave} />
      </View>
      </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.huge,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  catIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  catInfo: { flex: 1 },
  catName: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.textPrimary, marginBottom: 2 },
  catCurrent: { fontFamily: FONTS.body, fontSize: FONT_SIZE.caption, color: COLORS.textSecondary },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.borderControl,
    width: 136,
  },
  rupeePrefix: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    marginRight: 2,
  },
  input: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.sm,
    flex: 1,
    minWidth: 0,
    minHeight: 48,
  },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingTop: SPACING.xxxl,
  },
  error: { fontFamily: FONTS.body, fontSize: FONT_SIZE.bodySmall, color: COLORS.danger, marginBottom: SPACING.sm },
  footer: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: SPACING.huge,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
});
