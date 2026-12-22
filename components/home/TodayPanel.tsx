import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import IncomeForm from '@/components/home/IncomeForm';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import { ANIMATION, APP, COLORS, CURRENCY, RADIUS, SPACING, TYPE } from '@/constants';
import type { MonthSummary } from '@/db/queries';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useTopInset } from '@/hooks/useTopInset';

interface TodayPanelProps {
  summary: MonthSummary | null;
  failed: boolean;
  onRetry: () => void;
  onSaveIncome: (paise: number) => Promise<void>;
}

/** Home's coloured top: what is left to spend today, or what is needed to work that out. */
export default function TodayPanel({ summary, failed, onRetry, onSaveIncome }: TodayPanelProps) {
  const router = useRouter();
  const top = useTopInset();
  const reduced = useReduceMotion();
  const over = !failed && !!summary && summary.planPaise > 0 && summary.leftTodayPaise < 0;

  // The over-plan colour fades in above the normal one
  const overOpacity = useRef(new Animated.Value(over ? 1 : 0)).current;
  useEffect(() => {
    const toValue = over ? 1 : 0;
    if (reduced) overOpacity.setValue(toValue);
    else Animated.timing(overOpacity, { toValue, duration: ANIMATION.duration.change, useNativeDriver: true }).start();
  }, [over, reduced, overOpacity]);

  return (
    <View style={[styles.panel, { paddingTop: top }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.over, { opacity: overOpacity }]} />
      <View style={styles.header}>
        <Text style={styles.wordmark} accessibilityRole="header">{APP.name}</Text>
        <TouchableOpacity
          style={styles.profile}
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel="Profile"
        >
          <Icon name="person" color={COLORS.onFill} size={24} />
        </TouchableOpacity>
      </View>
      {failed ? (
        <View>
          <Text style={styles.failed}>Your month didn't load</Text>
          <Button label="Try again" kind="onFill" onPress={onRetry} style={styles.retry} />
        </View>
      ) : !summary ? (
        <View style={styles.loading} accessible accessibilityLabel="Loading your month">
          <View style={styles.loadingAmount} />
          <View style={styles.loadingLine} />
        </View>
      ) : summary.planPaise === 0 ? (
        <IncomeForm onSave={onSaveIncome} />
      ) : (
        <LeftToday summary={summary} reduced={reduced} />
      )}
    </View>
  );
}

/** Largest size at which the amount fits one line. DM Sans digits average about 0.6em. */
export function heroSize(text: string, width: number): number {
  return Math.max(40, Math.min(TYPE.amountHero.fontSize, Math.floor(width / (text.length * 0.6))));
}

function LeftToday({ summary, reduced }: { summary: MonthSummary; reduced: boolean }) {
  const { width } = useWindowDimensions();
  const { leftTodayPaise, tomorrowPaise, overMonthPaise, expensePaise } = summary;
  const over = leftTodayPaise < 0;
  const amount = CURRENCY.format(Math.abs(leftTodayPaise));
  const caption = over ? 'over for today' : 'left to spend today';
  const fontSize = heroSize(amount, width - SPACING.screenHorizontal * 2);

  // Fade the figure in whenever it changes, so a saved expense is noticed
  const opacity = useRef(new Animated.Value(1)).current;
  const shown = useRef(amount);
  useEffect(() => {
    if (shown.current === amount) return;
    shown.current = amount;
    if (reduced) return;
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: ANIMATION.duration.change, useNativeDriver: true }).start();
  }, [amount, reduced, opacity]);

  const [footLabel, footPaise] =
    overMonthPaise > 0 ? ['Over your plan for the month', overMonthPaise]
    : tomorrowPaise === null ? ['Spent this month', expensePaise]
    : [over ? 'Tomorrow becomes' : 'Tomorrow, if you stop here', tomorrowPaise];

  return (
    <>
      <View accessible accessibilityLabel={`${amount} ${caption}`}>
        <Animated.Text
          style={[styles.hero, { fontSize, lineHeight: fontSize * 1.1, letterSpacing: fontSize * -0.045, opacity }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.1} // already the largest text on screen, and must stay on one line
        >
          {amount}
        </Animated.Text>
        <Text style={styles.caption}>{caption}</Text>
      </View>
      <View style={styles.foot} accessible>
        <Text style={styles.footLabel}>{footLabel}</Text>
        <Text style={styles.footValue}>{CURRENCY.format(footPaise)}</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: COLORS.primary,
    borderBottomLeftRadius: RADIUS.card,
    borderBottomRightRadius: RADIUS.card,
    overflow: 'hidden',
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: SPACING.xl,
  },
  over: { backgroundColor: COLORS.danger },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md },
  wordmark: { ...TYPE.title, color: COLORS.onFill },
  profile: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -SPACING.sm },
  failed: { ...TYPE.amountLarge, color: COLORS.onFill },
  retry: { alignSelf: 'flex-start', marginTop: SPACING.md },
  loading: { gap: SPACING.sm },
  loadingAmount: { width: 200, height: 88, borderRadius: RADIUS.md, backgroundColor: COLORS.onFillLine, opacity: 0.4 },
  loadingLine: { width: 160, height: 24, borderRadius: RADIUS.xs, backgroundColor: COLORS.onFillLine, opacity: 0.4 },
  hero: { ...TYPE.amountHero, color: COLORS.onFill, marginLeft: -SPACING.xxs },
  caption: { ...TYPE.heading, color: COLORS.onFill },
  foot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: SPACING.md,
    marginTop: SPACING.xl,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.onFillLine,
  },
  footLabel: { ...TYPE.body, color: COLORS.onFill },
  footValue: { ...TYPE.bodyStrong, color: COLORS.onFill },
});
