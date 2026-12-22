import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import LimitNotice from '@/components/home/LimitNotice';
import TodayPanel from '@/components/home/TodayPanel';
import TransactionRow, { type Transaction } from '@/components/transactions/TransactionRow';
import Button from '@/components/ui/Button';
import { COLORS, SPACING, TYPE } from '@/constants';
import { getMonthSummary, setMonthlyIncome } from '@/db/queries';
import { useLoad } from '@/hooks/useLoad';

export default function HomeScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const [focused, setFocused] = useState(false);
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));

  const { data, failed, reload } = useLoad(async () => {
    const [summary, latest] = await Promise.all([
      getMonthSummary(db),
      db.getAllAsync<Transaction>('SELECT * FROM transactions ORDER BY transaction_date DESC, id DESC LIMIT 3'),
    ]);
    return { summary, latest };
  }, [db]);

  const saveIncome = async (paise: number) => {
    await setMonthlyIncome(db, paise);
    await reload();
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {focused && <StatusBar style="dark" />}
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TodayPanel summary={data?.summary ?? null} failed={failed} onRetry={reload} onSaveIncome={saveIncome} />

        {!failed && data && (
          <View style={styles.body}>
            {data.summary.alert && <LimitNotice alert={data.summary.alert} />}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle} accessibilityRole="header">Latest</Text>
              {data.latest.length > 0 && (
                <TouchableOpacity
                  style={styles.link}
                  onPress={() => router.push('/transaction/all')}
                  accessibilityRole="button"
                >
                  <Text style={styles.linkText}>All transactions</Text>
                </TouchableOpacity>
              )}
            </View>

            {data.latest.length === 0
              ? <Text style={styles.empty}>Expenses you add will show here.</Text>
              : data.latest.map((tx, i) => <TransactionRow key={tx.id} tx={tx} last={i === data.latest.length - 1} />)}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button testID="home.add-expense" label="Add expense" icon="plus" onPress={() => router.push('/expense/add')} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingBottom: SPACING.xl },
  body: { paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.md },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  sectionTitle: { ...TYPE.heading, color: COLORS.textPrimary },
  link: { minHeight: 48, justifyContent: 'center', paddingLeft: SPACING.sm },
  linkText: { ...TYPE.smallStrong, color: COLORS.primary },
  empty: { ...TYPE.body, color: COLORS.textSecondary },
  footer: { paddingHorizontal: SPACING.screenHorizontal, paddingVertical: SPACING.sm },
});
