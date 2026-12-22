import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import Icon from '@/components/ui/Icon';
import { CATEGORIES, COLORS, CURRENCY, SPACING, TYPE } from '@/constants';
import { dayKey, dayKeyFromISO } from '@/utils/date';

export interface Transaction {
  id: number;
  amount: number;
  category: string;
  note: string | null;
  transaction_date: string;
  type: 'expense' | 'income';
}

export const categoryLabel = (id: string) => CATEGORIES.find(c => c.id === id)?.label ?? id;

/** "today", "yesterday" or a short date. */
export function dayLabel(iso: string): string {
  const key = dayKeyFromISO(iso);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (key === dayKey()) return 'today';
  if (key === dayKey(yesterday)) return 'yesterday';
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/** One transaction, opening its detail. Used on Home and in the full list. */
export default function TransactionRow({ tx, last = false }: { tx: Transaction; last?: boolean }) {
  const router = useRouter();
  const category = categoryLabel(tx.category);
  const kind = tx.note ? category : tx.type === 'income' ? 'Income' : 'Expense';
  const title = tx.note || category;
  const detail = `${kind}, ${dayLabel(tx.transaction_date)}`;
  const amount = CURRENCY.format(tx.amount);

  return (
    <TouchableOpacity
      style={[styles.row, last && styles.last]}
      onPress={() => router.push(`/transaction/${tx.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${detail}, ${amount} ${tx.type === 'income' ? 'received' : 'spent'}`}
    >
      <Icon name={tx.category} color={COLORS.textPrimary} />
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
      <Text style={styles.amount}>{tx.type === 'income' ? '+' : ''}{amount}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    minHeight: 56,
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderEmphasized,
  },
  last: { borderBottomWidth: 0 },
  text: { flex: 1, minWidth: 0 },
  title: { ...TYPE.body, color: COLORS.textPrimary },
  detail: { ...TYPE.small, color: COLORS.textSecondary },
  amount: { ...TYPE.body, color: COLORS.textPrimary },
});
