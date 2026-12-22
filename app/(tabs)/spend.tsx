import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { categoryLabel, type Transaction } from '@/components/transactions/TransactionRow';
import Button from '@/components/ui/Button';
import ErrorState from '@/components/ui/ErrorState';
import Icon from '@/components/ui/Icon';
import Screen from '@/components/ui/Screen';
import { COLORS, CURRENCY, RADIUS, SPACING, TYPE } from '@/constants';
import { useLoad } from '@/hooks/useLoad';
import { daysIntoPeriod, periodStartISO, type SpendPeriod } from '@/utils/date';

const PERIODS: SpendPeriod[] = ['Week', 'Month', 'Quarter'];

/** Where the money went: a total for the period, then every category, largest first. */
export default function SpendScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [period, setPeriod] = useState<SpendPeriod>('Month');

  const { data, failed, reload } = useLoad(
    () => db.getAllAsync<Pick<Transaction, 'amount' | 'category'>>(
      `SELECT category, SUM(amount) AS amount FROM transactions
       WHERE type = 'expense' AND transaction_date >= ? GROUP BY category ORDER BY amount DESC`,
      [periodStartISO(period)]
    ),
    [db, period]
  );
  const total = useMemo(() => (data ?? []).reduce((sum, c) => sum + c.amount, 0), [data]);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">Spending</Text>
        <View style={styles.periods} accessibilityRole="radiogroup" accessibilityLabel="Period">
          {PERIODS.map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.period, period === p && styles.periodSelected]}
              onPress={() => setPeriod(p)}
              accessibilityRole="radio"
              accessibilityState={{ checked: period === p }}
            >
              <Text style={[styles.periodText, period === p && styles.periodTextSelected]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {failed ? <ErrorState what="Your spending" onRetry={reload} /> : !data ? null : (
        <ScrollView contentContainerStyle={styles.content}>
          <View accessible>
            <Text style={styles.label}>Spent this {period.toLowerCase()}</Text>
            <Text style={styles.total} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
              {CURRENCY.format(total)}
            </Text>
            {total > 0 && (
              <Text style={styles.label}>
                {CURRENCY.format(Math.round(total / daysIntoPeriod(period)))} a day on average
              </Text>
            )}
          </View>

          {data.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.label}>Expenses you add will be grouped by category here.</Text>
              <Button label="Add expense" icon="plus" onPress={() => router.push('/expense/add')} />
            </View>
          ) : (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.heading} accessibilityRole="header">Categories</Text>
                <TouchableOpacity style={styles.link} onPress={() => router.push('/profile/budget-edit')} accessibilityRole="button">
                  <Text style={styles.linkText}>Edit limits</Text>
                </TouchableOpacity>
              </View>
              {data.map(c => {
                const share = c.amount / total;
                return (
                  <View
                    key={c.category}
                    style={styles.row}
                    accessible
                    accessibilityLabel={`${categoryLabel(c.category)}, ${CURRENCY.format(c.amount)}, ${Math.round(share * 100)} percent`}
                  >
                    <Icon name={c.category} color={COLORS.textPrimary} />
                    <View style={styles.rowBody}>
                      <View style={styles.rowTop}>
                        <Text style={styles.name}>{categoryLabel(c.category)}</Text>
                        <Text style={styles.amount}>{CURRENCY.format(c.amount)}</Text>
                      </View>
                      <View style={styles.track}>
                        {/* Against the largest category, so small ones can still be compared */}
                        <View style={[styles.fill, { width: `${Math.max(1, (c.amount / data[0].amount) * 100)}%` }]} />
                      </View>
                    </View>
                    <Text style={styles.share}>{Math.round(share * 100)}%</Text>
                  </View>
                );
              })}
              <Button
                label="All transactions"
                kind="secondary"
                onPress={() => router.push('/transaction/all')}
                style={styles.all}
              />
            </View>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.md, gap: SPACING.md },
  title: { ...TYPE.title, color: COLORS.textPrimary },
  periods: { flexDirection: 'row', gap: SPACING.xs },
  period: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  periodSelected: { backgroundColor: COLORS.surfaceElevated, borderColor: COLORS.borderControl },
  periodText: { ...TYPE.bodyStrong, color: COLORS.textSecondary },
  periodTextSelected: { color: COLORS.textPrimary },
  content: { padding: SPACING.screenHorizontal, paddingBottom: SPACING.xxl, gap: SPACING.xxl },
  label: { ...TYPE.body, color: COLORS.textSecondary },
  total: { ...TYPE.amountHero, fontSize: 56, lineHeight: 64, letterSpacing: -2, color: COLORS.textPrimary },
  empty: { gap: SPACING.md },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heading: { ...TYPE.heading, color: COLORS.textPrimary },
  link: { minHeight: 48, justifyContent: 'center', paddingLeft: SPACING.sm },
  linkText: { ...TYPE.smallStrong, color: COLORS.primary },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, minHeight: 64, paddingVertical: SPACING.xs },
  rowBody: { flex: 1, minWidth: 0, gap: SPACING.xs },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: SPACING.sm },
  name: { ...TYPE.body, color: COLORS.textPrimary },
  amount: { ...TYPE.body, color: COLORS.textPrimary },
  track: { height: 4, borderRadius: 2, backgroundColor: COLORS.surfaceHover, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: COLORS.textSecondary },
  share: { ...TYPE.small, color: COLORS.textSecondary, minWidth: 40, textAlign: 'right' },
  all: { marginTop: SPACING.md },
});
