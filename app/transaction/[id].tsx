import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Icon from '@/components/ui/Icon';
import ScreenHeader from '@/components/ui/ScreenHeader';
import Screen from '@/components/ui/Screen';
import ErrorState from '@/components/ui/ErrorState';
import { useLoad } from '@/hooks/useLoad';
import Button from '@/components/ui/Button';
import type { Transaction } from '@/components/transactions/TransactionRow';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, CURRENCY, CATEGORIES } from '@/constants';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const db = useSQLiteContext();
  const { data: tx, failed, reload } = useLoad(async () => {
    const row = await db.getFirstAsync<Transaction>(`SELECT * FROM transactions WHERE id = ?`, [Number(id)]);
    if (!row) throw new Error(`No transaction ${id}`);
    return row;
  }, [db, id]);

  const handleDelete = () => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await db.runAsync(`DELETE FROM transactions WHERE id = ?`, [Number(id)]);
              router.back();
            } catch (e) {
              console.warn('Delete failed', e);
              Alert.alert('Not deleted', 'Something went wrong. Try again.');
            }
          },
        },
      ]
    );
  };

  if (failed || !tx) {
    return (
      <Screen>
        <ScreenHeader title="Transaction" />
        {failed && <ErrorState what="This transaction" onRetry={reload} />}
      </Screen>
    );
  }

  const category = CATEGORIES.find(c => c.id === tx.category);
  const isExpense = tx.type === 'expense';

  return (
    <Screen>
      <ScreenHeader title="Transaction" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Icon + Amount hero */}
        <View style={styles.hero}>
          <View style={[styles.iconBox, { backgroundColor: (category?.bgColor ?? COLORS.surfaceElevated) }]}>
            <Icon name={tx.category} color={category?.color ?? COLORS.neutral} size={36} />
          </View>
          <Text style={styles.amount}>
            {isExpense ? '' : '+'}{CURRENCY.format(tx.amount)}
          </Text>
        </View>

        {/* Detail rows */}
        <View style={styles.detailCard}>
          {[
            { label: 'Category', value: category?.label ?? tx.category },
            { label: 'Date', value: new Date(tx.transaction_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
            { label: 'Time', value: new Date(tx.transaction_date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) },
            { label: 'Type', value: tx.type === 'expense' ? 'Expense' : 'Income' },
            ...(tx.note ? [{ label: 'Note', value: tx.note }] : []),
          ].map((row, i, arr) => (
            <View key={row.label} style={[styles.detailRow, i === arr.length - 1 && styles.detailRowLast]}>
              <Text style={styles.detailLabel}>{row.label}</Text>
              <Text style={styles.detailValue}>{row.value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Action row */}
      <View style={styles.footer}>
        <Button
          label="Edit"
          kind="secondary"
          onPress={() => router.push({ pathname: '/expense/add', params: { id: String(id) } })}
        />
        <Button label="Delete" kind="danger" onPress={handleDelete} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: SPACING.huge,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
  },
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.xl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  amount: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bodyMedium,
    fontSize: 40,
    marginBottom: SPACING.md,
  },
  detailCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
    overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  detailRowLast: { borderBottomWidth: 0 },
  detailLabel: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
  },
  detailValue: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    maxWidth: '60%',
    textAlign: 'right',
  },
  footer: {
    gap: SPACING.sm,
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: SPACING.huge,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
});
