import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from '@/components/ui/Icon';
import { COLORS, RADIUS, SPACING, TYPE } from '@/constants';
import { dayKey, monthGrid } from '@/utils/date';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** One month at a time. Days after today cannot be picked. */
export default function Calendar({ value, onPick }: { value: Date; onPick: (day: Date) => void }) {
  const [month, setMonth] = useState(() => new Date(value.getFullYear(), value.getMonth(), 1));
  const today = new Date();
  const isCurrent = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
  const step = (by: number) => setMonth(m => new Date(m.getFullYear(), m.getMonth() + by, 1));

  return (
    <View style={styles.box}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.arrow} onPress={() => step(-1)} accessibilityRole="button" accessibilityLabel="Previous month">
          <Icon name="previous" color={COLORS.textPrimary} size={20} />
        </TouchableOpacity>
        <Text style={styles.month} accessibilityLiveRegion="polite">
          {month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
        </Text>
        <TouchableOpacity
          style={[styles.arrow, isCurrent && styles.off]}
          onPress={() => step(1)}
          disabled={isCurrent}
          accessibilityRole="button"
          accessibilityLabel="Next month"
        >
          <Icon name="chevron" color={COLORS.textPrimary} size={20} />
        </TouchableOpacity>
      </View>
      <View style={styles.week} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {WEEKDAYS.map(d => <Text key={d} style={styles.weekday} maxFontSizeMultiplier={1.2}>{d}</Text>)}
      </View>
      {monthGrid(month).map((week, i) => (
        <View key={i} style={styles.week}>
          {week.map((day, j) => {
            if (!day) return <View key={j} style={styles.day} />;
            const selected = dayKey(day) === dayKey(value);
            const future = dayKey(day) > dayKey(today);
            return (
              <TouchableOpacity
                key={j}
                style={[styles.day, selected && styles.selected]}
                onPress={() => onPick(day)}
                disabled={future}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled: future }}
                accessibilityLabel={day.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              >
                <Text
                  style={[styles.number, future && styles.future, selected && styles.numberSelected]}
                  maxFontSizeMultiplier={1.3}
                >
                  {day.getDate()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: SPACING.sm, padding: SPACING.xs, borderRadius: RADIUS.md, backgroundColor: COLORS.surfaceElevated },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.3 },
  month: { ...TYPE.bodyStrong, color: COLORS.textPrimary },
  week: { flexDirection: 'row' },
  weekday: { ...TYPE.micro, flex: 1, textAlign: 'center', color: COLORS.textTertiary },
  day: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.md },
  selected: { backgroundColor: COLORS.textPrimary },
  number: { ...TYPE.body, color: COLORS.textPrimary },
  numberSelected: { color: COLORS.onFill, fontFamily: TYPE.bodyStrong.fontFamily },
  future: { color: COLORS.textTertiary, opacity: 0.5 },
});
