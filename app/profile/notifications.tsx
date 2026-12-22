import { Alert, View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ensurePermission, syncWeeklyInsight } from '@/services/notifications';
import Icon from '@/components/ui/Icon';
import ScreenHeader from '@/components/ui/ScreenHeader';
import Screen from '@/components/ui/Screen';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, STORAGE_KEYS, NOTIFICATION } from '@/constants';

export default function NotificationsScreen() {
  const router = useRouter();
  const [prefs, setPrefs] = useState(NOTIFICATION.defaults);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATION_PREFS).then(raw => {
      if (raw) setPrefs({ ...NOTIFICATION.defaults, ...JSON.parse(raw) });
    });
  }, []);

  const toggle = async (key: keyof typeof prefs, value: boolean) => {
    if (value && key !== 'quietHours' && !(await ensurePermission())) {
      Alert.alert('Notifications are off', 'Enable notifications for FlowWise in your device settings to receive these.');
      return;
    }
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_PREFS, JSON.stringify(updated));
    if (key === 'weeklyInsight') await syncWeeklyInsight();
  };

  return (
    <Screen>
      <ScreenHeader title="Notifications" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionLabel}>Alerts</Text>
        <View style={styles.card}>
          <ToggleRow
            label="Spending Alerts"
            subtitle="At 75% and 100% of budget"
            value={prefs.spendingAlerts}
            onToggle={v => toggle('spendingAlerts', v)}
          />
          <ToggleRow
            label="Goal Milestones"
            subtitle="When you hit 50%, 75%, 100%"
            value={prefs.goalMilestones}
            onToggle={v => toggle('goalMilestones', v)}
          />
          <ToggleRow
            label="Weekly Insight"
            subtitle="Sunday evening summary"
            value={prefs.weeklyInsight}
            onToggle={v => toggle('weeklyInsight', v)}
            last
          />
        </View>

        <Text style={styles.sectionLabel}>Preferences</Text>
        <View style={styles.card}>
          <ToggleRow
            label="Quiet Hours"
            subtitle={`${NOTIFICATION.quietHours.start}:00 – ${NOTIFICATION.quietHours.end}:00`}
            value={prefs.quietHours}
            onToggle={v => toggle('quietHours', v)}
            last
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

function ToggleRow({ label, subtitle, value, onToggle, last = false }: {
  label: string;
  subtitle: string;
  value: boolean;
  onToggle: (v: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[styles.toggleRow, last && { borderBottomWidth: 0 }]}>
      <View style={styles.toggleInfo}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.surfaceHover, true: COLORS.primaryBg }}
        thumbColor={value ? COLORS.primary : COLORS.textTertiary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.huge,
  },
  sectionLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.label,
    color: COLORS.textTertiary,
    marginBottom: SPACING.sm,
    marginTop: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  toggleInfo: { flex: 1, paddingRight: SPACING.md },
  toggleLabel: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.textPrimary, marginBottom: 2 },
  toggleSubtitle: { fontFamily: FONTS.body, fontSize: FONT_SIZE.caption, color: COLORS.textSecondary },
});
