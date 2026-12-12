import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { getMonthlyIncome, setMonthlyIncome } from '@/db/queries';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, CURRENCY, CATEGORIES, EXPENSE_CATEGORIES } from '@/constants';

export default function BudgetEditScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const [budgets, setBudgets] = useState<{ category: string; monthly_limit: number; edited: string }[]>([]);
  const [incomeStr, setIncomeStr] = useState('');

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      async function load() {
        const rows = await db.getAllAsync<{ category: string; monthly_limit: number }>(
          `SELECT category, monthly_limit FROM budget_categories`
        );
        const income = await getMonthlyIncome(db);
        if (isMounted) {
          setIncomeStr(income > 0 ? String(income / 100) : '');
          // Every expense category is editable, even ones with no limit yet.
          setBudgets(EXPENSE_CATEGORIES.map(c => {
            const limit = rows.find(r => r.category === c.id)?.monthly_limit ?? 0;
            return { category: c.id, monthly_limit: limit, edited: limit > 0 ? String(limit / 100) : '' };
          }));
        }
      }
      load();
      return () => { isMounted = false; };
    }, [])
  );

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
      Alert.alert('Error', 'Could not save budget. Try again.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Edit Budget</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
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
                <Text style={styles.catIconText}>{cat?.icon ?? '📦'}</Text>
              </View>
              <View style={styles.catInfo}>
                <Text style={styles.catName}>{cat?.label ?? b.category}</Text>
                <Text style={styles.catCurrent}>{b.monthly_limit > 0 ? `Current: ${CURRENCY.format(b.monthly_limit)}/mo` : 'No limit set'}</Text>
              </View>
              <View style={styles.inputBox}>
                <Text style={styles.rupeePrefix}>₹</Text>
                <TextInput
                  style={styles.input}
                  value={b.edited}
                  onChangeText={v => handleChange(b.category, v)}
                  keyboardType="number-pad"
                  maxLength={7}
                />
              </View>
            </View>
          );
        })}

      </ScrollView>

      {(
        <View style={styles.footer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Budget</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.screenTop,
    paddingBottom: SPACING.md,
  },
  backBtn: { padding: SPACING.xs, width: 40 },
  backIcon: { color: COLORS.textPrimary, fontSize: 22 },
  title: { fontFamily: FONTS.displayMedium, fontSize: FONT_SIZE.h3, color: COLORS.textPrimary },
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
  catIconText: { fontSize: 22 },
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
    borderColor: COLORS.borderEmphasized,
    minWidth: 90,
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
    minWidth: 60,
  },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingTop: SPACING.xxxl,
  },
  footer: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: SPACING.huge,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  saveButtonText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.background,
  },
});
