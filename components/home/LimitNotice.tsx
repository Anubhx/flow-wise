import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { categoryLabel } from '@/components/transactions/TransactionRow';
import Icon from '@/components/ui/Icon';
import { COLORS, CURRENCY, SPACING, TYPE } from '@/constants';
import type { LimitAlert } from '@/utils/plan';

/** The one category near or over its limit, linking to the limits. */
export default function LimitNotice({ alert }: { alert: LimitAlert }) {
  const router = useRouter();
  const over = alert.leftPaise < 0;
  const color = over ? COLORS.danger : COLORS.warning;
  const name = categoryLabel(alert.category);
  const limit = CURRENCY.format(alert.limitPaise);

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => router.push('/profile/budget-edit')}
      accessibilityRole="button"
      accessibilityHint="Opens your category limits"
    >
      <Icon name="warning" color={color} />
      <Text style={[styles.text, { color }]}>
        {over
          ? `${name} is ${CURRENCY.format(-alert.leftPaise)} over its ${limit} limit`
          : `${name} has ${CURRENCY.format(alert.leftPaise)} left of ${limit}`}
      </Text>
      <Icon name="chevron" color={COLORS.textSecondary} size={18} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, minHeight: 56 },
  text: { ...TYPE.body, flex: 1 },
});
