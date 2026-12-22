import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import * as Haptics from 'expo-haptics';
import { notify } from '@/services/notifications';
import Icon from '@/components/ui/Icon';
import { goalIcon } from '@/utils/goalIcon';
import Screen from '@/components/ui/Screen';
import ErrorState from '@/components/ui/ErrorState';
import { useLoad } from '@/hooks/useLoad';
import Button from '@/components/ui/Button';
import ScreenHeader from '@/components/ui/ScreenHeader';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, CURRENCY } from '@/constants';

interface Goal {
  id: number;
  name: string;
  target_amount: number;
  saved_amount: number;
  icon: string;
  color: string;
  status: string;
}
interface Contribution { id: number; amount: number; created_at: string }

const QUICK = [500, 1000, 5000];

export default function GoalDetailScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const goalId = Number(id);

  const [amountStr, setAmountStr] = useState('');

  const { data, failed, reload } = useLoad(async () => {
    const goal = await db.getFirstAsync<Goal>(`SELECT * FROM goals WHERE id = ?`, [goalId]);
    if (!goal) throw new Error(`No goal ${goalId}`);
    const history = await db.getAllAsync<Contribution>(
      `SELECT id, amount, created_at FROM goal_contributions WHERE goal_id = ? ORDER BY id DESC`,
      [goalId]
    );
    return { goal, history };
  }, [db, goalId]);
  const goal = data?.goal ?? null;
  const history = data?.history ?? [];

  const notSaved = (e: unknown) => {
    console.warn('Goal change failed', e);
    Alert.alert('Not saved', 'Something went wrong. Try again.');
  };

  const addMoney = async (paise: number) => {
    if (!goal || paise <= 0) return;
    const newSaved = goal.saved_amount + paise;
    const completed = newSaved >= goal.target_amount;
    try { await db.withTransactionAsync(async () => {
      await db.runAsync(`INSERT INTO goal_contributions (goal_id, amount) VALUES (?, ?)`, [goalId, paise]);
      await db.runAsync(`UPDATE goals SET saved_amount = ?, status = ? WHERE id = ?`, [
        newSaved, completed ? 'completed' : 'active', goalId,
      ]);
    }); } catch (e) { return notSaved(e); }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAmountStr('');
    const before = goal.saved_amount / goal.target_amount;
    const after = newSaved / goal.target_amount;
    const hit = [1, 0.75, 0.5].find(m => before < m && after >= m);
    if (hit) {
      notify('goalMilestones', hit === 1 ? `${goal.name} fully funded!` : `${goal.name} is ${hit * 100}% there`, 'Nice work — keep the momentum going.');
    }
    if (completed && goal.status !== 'completed') {
      Alert.alert('Goal reached', `You've fully funded "${goal.name}". Amazing work.`);
    }
    reload();
  };

  const undoContribution = (c: Contribution) => {
    if (!goal) return;
    Alert.alert('Remove deposit', `Remove ${CURRENCY.format(c.amount)} from this goal?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const newSaved = Math.max(0, goal.saved_amount - c.amount);
          try { await db.withTransactionAsync(async () => {
            await db.runAsync(`DELETE FROM goal_contributions WHERE id = ?`, [c.id]);
            await db.runAsync(`UPDATE goals SET saved_amount = ?, status = ? WHERE id = ?`, [
              newSaved, newSaved >= goal.target_amount ? 'completed' : 'active', goalId,
            ]);
          }); } catch (e) { return notSaved(e); }
          reload();
        },
      },
    ]);
  };

  const deleteGoal = () => {
    Alert.alert('Delete goal', 'This removes the goal and its deposit history. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try { await db.withTransactionAsync(async () => {
            await db.runAsync(`DELETE FROM goal_contributions WHERE goal_id = ?`, [goalId]);
            await db.runAsync(`DELETE FROM goals WHERE id = ?`, [goalId]);
          }); } catch (e) { return notSaved(e); }
          router.back();
        },
      },
    ]);
  };

  if (failed || !goal) {
    return (
      <Screen modal>
        <ScreenHeader title="Goal" leave="close" />
        {failed && <ErrorState what="This goal" onRetry={reload} />}
      </Screen>
    );
  }

  const pct = goal.target_amount > 0 ? (goal.saved_amount / goal.target_amount) * 100 : 0;
  const shown = Math.min(100, Math.round(pct));
  const done = goal.status === 'completed';
  const remaining = Math.max(0, goal.target_amount - goal.saved_amount);
  const entered = Math.round((parseFloat(amountStr) || 0) * 100);

  return (
    <Screen avoidKeyboard modal>
      <ScreenHeader
        title="Goal"
        leave="close"
        right={
          <TouchableOpacity
            onPress={() => router.push({ pathname: '/goal/add', params: { id: String(goalId) } })}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Edit goal"
          >
            <Icon name="edit" color={COLORS.textPrimary} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={[styles.iconBox, { backgroundColor: goal.color + '22' }]}>
            <Icon name={goalIcon(goal.icon)} color={goal.color} size={34} />
          </View>
          <Text style={styles.name}>{goal.name}</Text>
          <Text style={[styles.saved, { color: done ? COLORS.primary : goal.color }]}>{CURRENCY.format(goal.saved_amount)}</Text>
          <Text style={styles.of}>of {CURRENCY.format(goal.target_amount)} · {shown}%</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${shown}%`, backgroundColor: done ? COLORS.primary : goal.color }]} />
          </View>
          <Text style={styles.remaining}>
            {done ? 'Goal reached' : `${CURRENCY.format(remaining)} to go`}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Add money</Text>
          <View style={styles.inputRow}>
            <Text style={styles.prefix}>₹</Text>
            <TextInput
              style={styles.input}
              value={amountStr}
              accessibilityLabel="Amount to add in rupees"
              onChangeText={setAmountStr}
              placeholder="0"
              placeholderTextColor={COLORS.textTertiary}
              keyboardType="number-pad"
              maxLength={8}
            />
          </View>
          <View style={styles.chips}>
            {QUICK.map(q => (
              <TouchableOpacity accessibilityRole="button" key={q} style={styles.chip} onPress={() => setAmountStr(String(q))}>
                <Text style={styles.chipText}>+₹{q.toLocaleString('en-IN')}</Text>
              </TouchableOpacity>
            ))}
            {remaining > 0 && (
              <TouchableOpacity accessibilityRole="button" style={styles.chip} onPress={() => setAmountStr(String(Math.ceil(remaining / 100)))}>
                <Text style={styles.chipText}>Finish it</Text>
              </TouchableOpacity>
            )}
          </View>
          <Button label="Add to goal" disabled={entered <= 0} onPress={() => addMoney(entered)} />
        </View>

        <Text style={styles.section}>Deposits</Text>
        {history.length === 0 ? (
          <Text style={styles.empty}>No deposits yet. Every bit counts.</Text>
        ) : (
          <View style={styles.card}>
            {history.map((c, i) => (
              <View key={c.id} style={[styles.histRow, i === history.length - 1 && { borderBottomWidth: 0 }]}>
                <Text style={styles.histDate}>
                  {new Date(c.created_at.replace(' ', 'T') + 'Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </Text>
                <Text style={styles.histAmt}>{CURRENCY.format(c.amount)}</Text>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => undoContribution(c)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove deposit of ${CURRENCY.format(c.amount)}`}
                >
                  <Icon name="trash" color={COLORS.textSecondary} size={20} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <Button label="Delete goal" kind="danger" onPress={deleteGoal} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: SPACING.screenHorizontal, paddingBottom: SPACING.huge },
  hero: { alignItems: 'center', marginVertical: SPACING.xl },
  iconBox: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
  name: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.h2, color: COLORS.textPrimary, marginBottom: SPACING.xs },
  saved: { fontFamily: FONTS.bodyMedium, fontSize: 36 },
  of: { fontFamily: FONTS.body, fontSize: FONT_SIZE.body, color: COLORS.textSecondary, marginBottom: SPACING.md },
  track: { alignSelf: 'stretch', height: 10, borderRadius: RADIUS.pill, backgroundColor: COLORS.surfaceHover, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: RADIUS.pill },
  remaining: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.textSecondary, marginTop: SPACING.sm },
  card: { backgroundColor: COLORS.surfaceElevated, borderRadius: RADIUS.card, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.borderEmphasized, marginBottom: SPACING.lg },
  label: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.label, color: COLORS.textTertiary, marginBottom: SPACING.sm },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  prefix: { fontFamily: FONTS.bodyMedium, fontSize: 28, color: COLORS.textSecondary, marginRight: SPACING.xs },
  input: { flex: 1, fontFamily: FONTS.bodyMedium, fontSize: 28, color: COLORS.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginVertical: SPACING.md },
  chip: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: RADIUS.pill, backgroundColor: COLORS.surfaceHover },
  chipText: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.caption, color: COLORS.textPrimary },
  section: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.h3, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  empty: { fontFamily: FONTS.body, color: COLORS.textSecondary, textAlign: 'center', marginVertical: SPACING.lg },
  histRow: { flexDirection: 'row', alignItems: 'center', minHeight: 56, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.border },
  histDate: { flex: 1, fontFamily: FONTS.body, color: COLORS.textSecondary },
  histAmt: { fontFamily: FONTS.bodyMedium, color: COLORS.textPrimary },
});
