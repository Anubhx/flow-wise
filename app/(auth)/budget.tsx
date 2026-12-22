import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { getMonthlyIncome, setMonthlyIncome } from '@/db/queries';
import Icon from '@/components/ui/Icon';
import Screen from '@/components/ui/Screen';
import Button from '@/components/ui/Button';
import { BUDGET, COLORS, FONTS, FONT_SIZE, SPACING, RADIUS } from '@/constants';

// Shares of take-home pay. What is left over is for savings.
const SHARES = BUDGET.suggestedAllocation;
const BUDGET_CATEGORIES = [
  { id: 'housing', label: 'Housing', bgColor: COLORS.warningBg, barColor: COLORS.warning, pct: SHARES.housing },
  { id: 'food', label: 'Food & Dining', bgColor: COLORS.infoBg, barColor: COLORS.info, pct: SHARES.food },
  { id: 'transport', label: 'Transport', bgColor: COLORS.primaryBg, barColor: COLORS.primary, pct: SHARES.transport },
  { id: 'leisure', label: 'Leisure', bgColor: COLORS.dangerBg, barColor: COLORS.danger, pct: SHARES.leisure },
  { id: 'health', label: 'Health', bgColor: COLORS.dangerBg, barColor: COLORS.danger, pct: SHARES.health },
];

export default function BudgetScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const [incomeInput, setIncomeInput] = useState('');
  const [error, setError] = useState('');

  // Someone resuming setup may already have an income saved
  useEffect(() => {
    getMonthlyIncome(db)
      .then(paise => { if (paise > 0) setIncomeInput(v => v || String(paise / 100)); })
      .catch(e => console.error('Failed to read income', e));
  }, [db]);

  const income = parseInt(incomeInput.replace(/\D/g, ''), 10) || 0;

  const budgets = income > 0
    ? BUDGET_CATEGORIES.map(c => ({ ...c, amount: Math.round(income * c.pct) }))
    : [];
  const planned = budgets.reduce((sum, b) => sum + b.amount, 0);

  const handleSave = async () => {
    if (budgets.length > 0) {
      try {
        await db.withTransactionAsync(async () => {
          await setMonthlyIncome(db, income * 100);
          for (const b of budgets) {
            await db.runAsync(
              'INSERT OR REPLACE INTO budget_categories (category, monthly_limit) VALUES (?, ?)',
              [b.id, b.amount * 100]
            );
          }
        });
      } catch (e) {
        console.error('Failed to save budget', e);
        setError("Your budget wasn't saved. Try again.");
        return;
      }
    }
    router.push('/(auth)/done');
  };

  const formatINR = (n: number) =>
    `₹${n.toLocaleString('en-IN')}`;

  return (
    <Screen avoidKeyboard>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="back" color={COLORS.textPrimary} size={22} />
          </TouchableOpacity>
          <Text style={styles.stepLabel}>Step 3 of 3</Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => router.push('/(auth)/done')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.skipRight}>I'll set this later</Text>
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text style={styles.title}>Set your budget</Text>
        <Text style={styles.subtitle}>
          Tell us your income and we'll suggest smart category limits.
        </Text>

        {/* Monthly income label */}
        <Text style={styles.sectionLabel}>Monthly take-home</Text>

        {/* Income input box */}
        <View style={styles.incomeBox}>
          <Text style={styles.currencySymbol}>₹</Text>
          <TextInput
            style={styles.incomeInput}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={COLORS.textTertiary}
            value={incomeInput}
            onChangeText={v => { setIncomeInput(v); setError(''); }}
            accessibilityLabel="Monthly take-home pay in rupees"
            maxLength={8}
          />
        </View>

        {/* Suggested limits */}
        {budgets.length > 0 && (
          <>
            <View style={styles.suggestionsHeader}>
              <Text style={styles.sectionLabel}>Suggested limits</Text>
            </View>

            <View style={styles.categoriesList}>
              {budgets.map(b => (
                <View key={b.id} style={styles.catRow}>
                  <View style={[styles.catIconBox, { backgroundColor: b.bgColor }]}>
                    <Icon name={b.id} color={b.barColor} />
                  </View>
                  <View style={styles.catInfo}>
                    <Text style={styles.catName}>{b.label}</Text>
                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${b.pct * 100 * 2}%`, backgroundColor: b.barColor }
                        ]}
                      />
                    </View>
                    <Text style={styles.catPct}>{Math.round(b.pct * 100)}%</Text>
                  </View>
                  <Text style={[styles.catAmount, { color: b.barColor }]}>
                    {formatINR(b.amount)}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={styles.leftover}>
              {formatINR(planned)} planned, {formatINR(income - planned)} left for savings. You can change every limit later in Profile.
            </Text>
          </>
        )}
      </ScrollView>

      {/* Footer CTA */}
      <View style={styles.footer}>
        {error ? <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text> : null}
        <Button label="Looks good, let's go" onPress={handleSave} disabled={budgets.length === 0} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.md,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
  },
  skipRight: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
  },
  title: {
    fontFamily: FONTS.displayBold,
    fontSize: 30,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
  sectionLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.textTertiary,
    marginBottom: 10,
  },
  incomeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 26,
  },
  currencySymbol: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 32,
    color: COLORS.primary,
    marginRight: 6,
  },
  incomeInput: {
    flex: 1,
    fontFamily: FONTS.bodyMedium,
    fontSize: 32,
    color: COLORS.textPrimary,
  },
  suggestionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  leftover: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginTop: SPACING.md,
  },
  error: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.danger,
    marginBottom: SPACING.sm,
  },
  categoriesList: {
    gap: 10,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  catIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catInfo: {
    flex: 1,
  },
  catName: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  progressTrack: {
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 100,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 100,
  },
  catPct: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  catAmount: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
  },
  footer: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: 40,
    paddingTop: 12,
  },
});
