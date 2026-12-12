import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useState, useCallback } from 'react';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import * as Haptics from 'expo-haptics';
import { notify } from '@/services/notifications';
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

  const [goal, setGoal] = useState<Goal | null>(null);
  const [history, setHistory] = useState<Contribution[]>([]);
  const [amountStr, setAmountStr] = useState('');

  const load = useCallback(async () => {
    const g = await db.getFirstAsync<Goal>(`SELECT * FROM goals WHERE id = ?`, [goalId]);
    const h = await db.getAllAsync<Contribution>(
      `SELECT id, amount, created_at FROM goal_contributions WHERE goal_id = ? ORDER BY id DESC`,
      [goalId]
    );
    setGoal(g ?? null);
    setHistory(h);
  }, [db, goalId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const addMoney = async (paise: number) => {
    if (!goal || paise <= 0) return;
    const newSaved = goal.saved_amount + paise;
    const completed = newSaved >= goal.target_amount;
    await db.withTransactionAsync(async () => {
      await db.runAsync(`INSERT INTO goal_contributions (goal_id, amount) VALUES (?, ?)`, [goalId, paise]);
      await db.runAsync(`UPDATE goals SET saved_amount = ?, status = ? WHERE id = ?`, [
        newSaved, completed ? 'completed' : 'active', goalId,
      ]);
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAmountStr('');
    const before = goal.saved_amount / goal.target_amount;
    const after = newSaved / goal.target_amount;
    const hit = [1, 0.75, 0.5].find(m => before < m && after >= m);
    if (hit) {
      notify('goalMilestones', hit === 1 ? `🎉 ${goal.name} fully funded!` : `${goal.name} is ${hit * 100}% there`, 'Nice work — keep the momentum going.');
    }
    if (completed && goal.status !== 'completed') {
      Alert.alert('🎉 Goal reached!', `You've fully funded "${goal.name}". Amazing work.`);
    }
    load();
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
          await db.withTransactionAsync(async () => {
            await db.runAsync(`DELETE FROM goal_contributions WHERE id = ?`, [c.id]);
            await db.runAsync(`UPDATE goals SET saved_amount = ?, status = ? WHERE id = ?`, [
              newSaved, newSaved >= goal.target_amount ? 'completed' : 'active', goalId,
            ]);
          });
          load();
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
          await db.withTransactionAsync(async () => {
            await db.runAsync(`DELETE FROM goal_contributions WHERE goal_id = ?`, [goalId]);
            await db.runAsync(`DELETE FROM goals WHERE id = ?`, [goalId]);
          });
          router.back();
        },
      },
    ]);
  };

  if (!goal) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}><Text style={styles.iconText}>✕</Text></TouchableOpacity>
        </View>
        <Text style={styles.empty}>Goal not found.</Text>
      </View>
    );
  }

  const pct = goal.target_amount > 0 ? (goal.saved_amount / goal.target_amount) * 100 : 0;
  const shown = Math.min(100, Math.round(pct));
  const done = goal.status === 'completed';
  const remaining = Math.max(0, goal.target_amount - goal.saved_amount);
  const entered = Math.round((parseFloat(amountStr) || 0) * 100);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}><Text style={styles.iconText}>✕</Text></TouchableOpacity>
        <Text style={styles.title}>Goal</Text>
        <TouchableOpacity onPress={() => router.push({ pathname: '/goal/add', params: { id: String(goalId) } })} style={styles.iconBtn}>
          <Text style={styles.iconText}>✏️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={[styles.emojiBox, { backgroundColor: goal.color + '22' }]}>
            <Text style={styles.emoji}>{goal.icon}</Text>
          </View>
          <Text style={styles.name}>{goal.name}</Text>
          <Text style={[styles.saved, { color: done ? COLORS.primary : goal.color }]}>{CURRENCY.format(goal.saved_amount)}</Text>
          <Text style={styles.of}>of {CURRENCY.format(goal.target_amount)} · {shown}%</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${shown}%`, backgroundColor: done ? COLORS.primary : goal.color }]} />
          </View>
          <Text style={styles.remaining}>
            {done ? '🎉 Goal reached' : `${CURRENCY.format(remaining)} to go`}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Add money</Text>
          <View style={styles.inputRow}>
            <Text style={styles.prefix}>₹</Text>
            <TextInput
              style={styles.input}
              value={amountStr}
              onChangeText={setAmountStr}
              placeholder="0"
              placeholderTextColor={COLORS.textTertiary}
              keyboardType="number-pad"
              maxLength={8}
            />
          </View>
          <View style={styles.chips}>
            {QUICK.map(q => (
              <TouchableOpacity key={q} style={styles.chip} onPress={() => setAmountStr(String(q))}>
                <Text style={styles.chipText}>+₹{q.toLocaleString('en-IN')}</Text>
              </TouchableOpacity>
            ))}
            {remaining > 0 && (
              <TouchableOpacity style={styles.chip} onPress={() => setAmountStr(String(Math.ceil(remaining / 100)))}>
                <Text style={styles.chipText}>Finish it</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={[styles.cta, entered <= 0 && { opacity: 0.4 }]}
            disabled={entered <= 0}
            onPress={() => addMoney(entered)}
          >
            <Text style={styles.ctaText}>Add to goal</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.section}>Deposits</Text>
        {history.length === 0 ? (
          <Text style={styles.empty}>No deposits yet. Every bit counts.</Text>
        ) : (
          <View style={styles.card}>
            {history.map((c, i) => (
              <TouchableOpacity
                key={c.id}
                style={[styles.histRow, i === history.length - 1 && { borderBottomWidth: 0 }]}
                onLongPress={() => undoContribution(c)}
                onPress={() => undoContribution(c)}
              >
                <Text style={styles.histDate}>
                  {new Date(c.created_at.replace(' ', 'T') + 'Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </Text>
                <Text style={styles.histAmt}>+{CURRENCY.format(c.amount)}</Text>
              </TouchableOpacity>
            ))}
            <Text style={styles.hint}>Tap a deposit to remove it</Text>
          </View>
        )}

        <TouchableOpacity style={styles.deleteBtn} onPress={deleteGoal}>
          <Text style={styles.deleteText}>🗑 Delete goal</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.screenTop, paddingBottom: SPACING.md },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  iconText: { color: COLORS.textPrimary, fontSize: 20 },
  title: { fontFamily: FONTS.displayMedium, fontSize: FONT_SIZE.h3, color: COLORS.textPrimary },
  scroll: { paddingHorizontal: SPACING.screenHorizontal, paddingBottom: SPACING.huge },
  hero: { alignItems: 'center', marginVertical: SPACING.xl },
  emojiBox: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
  emoji: { fontSize: 34 },
  name: { fontFamily: FONTS.displayMedium, fontSize: FONT_SIZE.h2, color: COLORS.textPrimary, marginBottom: SPACING.xs },
  saved: { fontFamily: FONTS.displayMedium, fontSize: 36 },
  of: { fontFamily: FONTS.body, fontSize: FONT_SIZE.body, color: COLORS.textSecondary, marginBottom: SPACING.md },
  track: { alignSelf: 'stretch', height: 10, borderRadius: RADIUS.pill, backgroundColor: COLORS.surfaceHover, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: RADIUS.pill },
  remaining: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.textSecondary, marginTop: SPACING.sm },
  card: { backgroundColor: COLORS.surfaceElevated, borderRadius: RADIUS.card, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.borderEmphasized, marginBottom: SPACING.lg },
  label: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.label, color: COLORS.textTertiary, letterSpacing: 1, marginBottom: SPACING.sm },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  prefix: { fontFamily: FONTS.displayMedium, fontSize: 28, color: COLORS.textSecondary, marginRight: SPACING.xs },
  input: { flex: 1, fontFamily: FONTS.displayMedium, fontSize: 28, color: COLORS.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginVertical: SPACING.md },
  chip: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: RADIUS.pill, backgroundColor: COLORS.surfaceHover },
  chipText: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.caption, color: COLORS.textPrimary },
  cta: { backgroundColor: COLORS.primary, borderRadius: RADIUS.pill, paddingVertical: SPACING.md, alignItems: 'center' },
  ctaText: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.background },
  section: { fontFamily: FONTS.displayMedium, fontSize: FONT_SIZE.h3, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  empty: { fontFamily: FONTS.body, color: COLORS.textSecondary, textAlign: 'center', marginVertical: SPACING.lg },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.border },
  histDate: { fontFamily: FONTS.body, color: COLORS.textSecondary },
  histAmt: { fontFamily: FONTS.bodyMedium, color: COLORS.primary },
  hint: { fontFamily: FONTS.body, fontSize: FONT_SIZE.caption, color: COLORS.textTertiary, textAlign: 'center', marginTop: SPACING.sm },
  deleteBtn: { alignItems: 'center', paddingVertical: SPACING.md, marginTop: SPACING.md },
  deleteText: { fontFamily: FONTS.bodyMedium, color: COLORS.danger },
});
