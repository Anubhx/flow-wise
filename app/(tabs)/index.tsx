import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { useUser } from '@clerk/clerk-expo';
import { useAuthStore } from '@/store/useAuthStore';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, CURRENCY, CATEGORIES } from '@/constants';
import SalaryBanner from '@/components/home/SalaryBanner';
import StreakChip from '@/components/home/StreakChip';
import { getMonthSummary, type MonthSummary } from '@/db/queries';
import { computeStreak, dayKeyFromISO } from '@/utils/date';

export default function HomeScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { user } = useUser();
  const { profile } = useAuthStore();
  
  const userName = user?.firstName || profile?.name?.split(' ')[0] || 'there';
  const [summary, setSummary] = useState<MonthSummary | null>(null);
  const [streak, setStreak] = useState(0);
  const [recentTx, setRecentTx] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      async function loadData() {
        try {
          const [monthSummary, txs, dates] = await Promise.all([
            getMonthSummary(db),
            db.getAllAsync(`SELECT * FROM transactions ORDER BY transaction_date DESC LIMIT 3`),
            db.getAllAsync<{ transaction_date: string }>(
              `SELECT transaction_date FROM transactions ORDER BY transaction_date DESC LIMIT 400`
            ),
          ]);

          if (isMounted) {
            setSummary(monthSummary);
            setRecentTx(txs);
            setStreak(computeStreak(dates.map(d => dayKeyFromISO(d.transaction_date))));
          }
        } catch (e) {
          console.error(e);
        }
      }
      loadData();
      return () => { isMounted = false };
    }, [])
  );

  const renderTransaction = (tx: any) => {
    const category = CATEGORIES.find(c => c.id === tx.category);
    return (
      <View key={tx.id} style={styles.txRow}>
        <View style={[styles.txIconBox, { backgroundColor: category?.color + '22' }]}>
          <Text style={styles.txIcon}>{category?.icon || '📝'}</Text>
        </View>
        <View style={styles.txInfo}>
          <Text style={styles.txTitle}>{category?.label || tx.category}</Text>
          <Text style={styles.txDate}>
            {new Date(tx.transaction_date).toLocaleDateString([], { month: 'short', day: 'numeric' })} 
            {tx.note ? ` · ${tx.note}` : ''}
          </Text>
        </View>
        <Text style={[styles.txAmount, tx.type === 'income' && { color: COLORS.primary }]}>
          {tx.type === 'income' ? '+' : '-'}{CURRENCY.format(tx.amount)}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greetingHeader}>Hi {userName} 👋</Text>
            <Text style={styles.headerSubtitle}>Ready to flow?</Text>
          </View>
          
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.avatarBtn}
              onPress={() => router.push('/profile')}
            >
              {user?.imageUrl ? (
                <Image source={{ uri: user.imageUrl }} style={styles.avatarImg} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitial}>
                    {userName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.bellBtn} onPress={() => router.push('/profile/notifications')}>
              <Text style={styles.bellIcon}>🔔</Text>
            </TouchableOpacity>
          </View>
        </View>

        <StreakChip streakCount={streak} />
        <SalaryBanner />

        {!summary ? (
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Left this month</Text>
            <Text style={styles.balanceAmount}>…</Text>
          </View>
        ) : summary.incomePaise === 0 ? (
          <TouchableOpacity
            style={styles.balanceCard}
            activeOpacity={0.8}
            onPress={() => router.push('/profile/budget-edit')}
          >
            <Text style={styles.balanceLabel}>Set up your month</Text>
            <Text style={styles.balanceAmount}>{CURRENCY.format(0)}</Text>
            <Text style={styles.safeToSpend}>Add your monthly income to see what you can safely spend →</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Left this month</Text>
            <Text style={[styles.balanceAmount, (summary?.leftPaise ?? 0) < 0 && { color: COLORS.danger }]}>
              {CURRENCY.format(summary?.leftPaise ?? 0)}
            </Text>
            <Text style={styles.safeToSpend}>
              Safe to spend today: {CURRENCY.format(summary?.safeToSpendTodayPaise ?? 0)}
            </Text>

            <View style={styles.progressContainer}>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(100, Math.round(summary?.percentSpent ?? 0))}%`,
                      backgroundColor: (summary?.percentSpent ?? 0) >= 100 ? COLORS.danger : (summary?.percentSpent ?? 0) >= 75 ? COLORS.warning : COLORS.primary,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {Math.round(summary?.percentSpent ?? 0)}% of {summary && summary.budgetPaise > 0 ? 'budget' : 'income'} spent
              </Text>
              <TouchableOpacity onPress={() => router.push('/profile/budget-edit')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={[styles.progressText, { color: COLORS.primary, marginTop: 6 }]}>Edit budget →</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={() => router.push('/expense/add')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: COLORS.primaryBg || 'rgba(42,255,214,0.1)' }]}>
              <Text style={styles.actionIcon}>➕</Text>
            </View>
            <Text style={styles.actionLabel}>Add Expense</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/(tabs)/insights')}>
            <View style={[styles.actionIconBox, { backgroundColor: COLORS.warningBg || 'rgba(255,191,0,0.1)' }]}>
              <Text style={styles.actionIcon}>🧠</Text>
            </View>
            <Text style={styles.actionLabel}>Money Mood</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/goal/add')}>
            <View style={[styles.actionIconBox, { backgroundColor: 'rgba(56,189,248,0.1)' }]}>
              <Text style={styles.actionIcon}>🎯</Text>
            </View>
            <Text style={styles.actionLabel}>Set Goal</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => router.push('/transaction/all')}>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.txList}>
          {recentTx.length === 0 ? (
            <Text style={styles.emptyText}>No recent transactions</Text>
          ) : (
            recentTx.map(renderTransaction)
          )}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.screenTop,
    paddingBottom: SPACING.huge,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  greetingHeader: {
    fontFamily: FONTS.displayMedium,
    fontSize: FONT_SIZE.h2,
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryBg,
  },
  avatarInitial: {
    fontFamily: FONTS.displayBold,
    fontSize: FONT_SIZE.body,
    color: COLORS.primary,
  },
  bellBtn: {
    padding: SPACING.sm,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.circle,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  bellIcon: {
    fontSize: 20,
  },
  balanceCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.xxl,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  balanceLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  balanceAmount: {
    fontFamily: FONTS.displayBold,
    fontSize: 40,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  safeToSpend: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.primary,
    marginBottom: SPACING.lg,
  },
  progressContainer: {
    marginTop: SPACING.sm,
  },
  progressTrack: {
    height: 8,
    backgroundColor: COLORS.surfaceHover,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    marginBottom: SPACING.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  progressText: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xxxl,
  },
  actionBtn: {
    alignItems: 'center',
    width: '30%',
  },
  actionIconBox: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontFamily: FONTS.displayMedium,
    fontSize: FONT_SIZE.h3,
    color: COLORS.textPrimary,
  },
  viewAll: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.primary,
  },
  txList: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  txIconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  txIcon: {
    fontSize: 20,
  },
  txInfo: {
    flex: 1,
  },
  txTitle: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  txDate: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
  },
  txAmount: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
  },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: SPACING.lg,
  }
});
