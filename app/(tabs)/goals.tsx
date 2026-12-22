import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Icon from '@/components/ui/Icon';
import { goalIcon } from '@/utils/goalIcon';
import Screen from '@/components/ui/Screen';
import ErrorState from '@/components/ui/ErrorState';
import { useLoad } from '@/hooks/useLoad';
import Button from '@/components/ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, CURRENCY } from '@/constants';

export default function GoalsScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { data, failed, reload } = useLoad(
    () => db.getAllAsync<any>(`SELECT * FROM goals ORDER BY created_at DESC`),
    [db]
  );
  const goals = data ?? [];

  const activeGoals = goals.filter(g => g.status !== 'completed');
  const completedGoals = goals.filter(g => g.status === 'completed');
  const totalSavedPaise = goals.reduce((sum, g) => sum + (g.saved_amount || 0), 0);
  const totalTargetPaise = goals.reduce((sum, g) => sum + g.target_amount, 0);

  const renderGoalCard = (g: any) => {
    const progress = g.target_amount > 0 ? (g.saved_amount / g.target_amount) * 100 : 0;
    const isCompleted = g.status === 'completed' || progress >= 100;
    const displayProgress = Math.min(Math.round(progress), 100);

    return (
      <TouchableOpacity accessibilityRole="button"
        key={g.id}
        activeOpacity={0.8}
        onPress={() => router.push(`/goal/${g.id}`)}
        style={[styles.goalCard, isCompleted && styles.goalCardCompleted]}
      >
        <View style={styles.goalHeader}>
          <View style={[styles.iconBox, { backgroundColor: g.color + '22' }]}>
            <Icon name={goalIcon(g.icon)} color={g.color} size={24} />
          </View>
          <View style={styles.goalInfo}>
            <Text style={styles.goalName}>{g.name}</Text>
            <Text style={styles.goalAmount}>
              {CURRENCY.format(g.saved_amount)} / {CURRENCY.format(g.target_amount)}
            </Text>
          </View>
          {isCompleted ? (
            <View style={styles.celebrationBadge}>
              <Icon name="check" color={COLORS.primary} size={20} />
            </View>
          ) : (
            <Text style={[styles.percentText, { color: g.color }]}>{displayProgress}%</Text>
          )}
        </View>

        <View style={styles.progressTrack}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${displayProgress}%`, backgroundColor: isCompleted ? COLORS.primary : g.color }
            ]} 
          />
        </View>
        {!isCompleted && (
          <Text style={styles.goalAmount}>Tap to add money</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Your goals</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => router.push('/goal/add')} accessibilityRole="button" accessibilityLabel="Add goal">
          <Icon name="plus" color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {failed ? <ErrorState what="Your goals" onRetry={reload} /> : (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {goals.length > 0 && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total saved</Text>
          <Text style={styles.summaryAmount}>{CURRENCY.format(totalSavedPaise)}</Text>
          <Text style={styles.summarySubtext}>across {activeGoals.length} active {activeGoals.length === 1 ? 'goal' : 'goals'}</Text>
        </View>
        )}

        <View style={styles.goalsList}>
          {!data ? null : goals.length === 0 ? (
            <View style={styles.emptyState}>
               <View style={styles.emptyIcon}><Icon name="target" color={COLORS.textSecondary} size={48} /></View>
               <Text style={styles.emptyTitle}>No goals yet</Text>
               <Text style={styles.emptySubtext}>Set a target and add money as you save.</Text>
               <Button label="Create goal" kind="secondary" onPress={() => router.push('/goal/add')} />
            </View>
          ) : (
            <>
              {activeGoals.map(renderGoalCard)}
              {completedGoals.length > 0 && (
                <>
                  <Text style={[styles.emptySubtext, { textAlign: 'left', marginTop: 16, marginBottom: 8 }]}>Completed</Text>
                  {completedGoals.map(renderGoalCard)}
                </>
              )}
            </>
          )}
        </View>

      </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  title: {
    fontFamily: FONTS.displayMedium,
    fontSize: FONT_SIZE.h2,
    color: COLORS.textPrimary,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.circle,
    backgroundColor: COLORS.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  scrollContent: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: SPACING.huge,
  },
  summaryCard: {
    backgroundColor: COLORS.primaryBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.xxxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  summaryLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  summaryAmount: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 40,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  summarySubtext: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
  },
  goalsList: {
    gap: SPACING.md,
  },
  goalCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  goalCardCompleted: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.background,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  goalInfo: {
    flex: 1,
  },
  goalName: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  goalAmount: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
  },
  percentText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.h3,
  },
  celebrationBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressTrack: {
    height: 8,
    backgroundColor: COLORS.surfaceHover,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyIcon: {
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  emptySubtext: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
});
