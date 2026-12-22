import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/useAuthStore';
import { BANKS } from '@/utils/banks';
import Icon from '@/components/ui/Icon';
import ScreenHeader from '@/components/ui/ScreenHeader';
import Screen from '@/components/ui/Screen';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, APP, ONBOARDING } from '@/constants';

export default function SettingsScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const persona = ONBOARDING.personas.find(p => p.id === profile?.persona);

  return (
    <Screen>
      <ScreenHeader title="Settings" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.card}>
          <InfoRow label="Full Name" value={profile?.name ?? '—'} />
          <InfoRow label="Email" value={profile?.email || '—'} />
          <InfoRow label="Persona" value={persona?.label ?? '—'} />
          <InfoRow label="Main bank" value={BANKS.find(b => b.id === profile?.bank)?.name ?? '—'} last />
        </View>

        <Text style={styles.sectionLabel}>Preferences</Text>
        <View style={styles.card}>
          <InfoRow label="Currency" value="INR (₹)" />
          <InfoRow label="Theme" value="Dark (default)" last />
        </View>

        <Text style={styles.sectionLabel}>About</Text>
        <View style={styles.card}>
          <InfoRow label="App Name" value={APP.name} />
          <InfoRow label="Version" value={APP.version} />
          <InfoRow label="Support" value={APP.supportEmail} />
          <InfoRow label="Icons" value="Solar by 480 Design (CC BY 4.0)" last />
        </View>
      </ScrollView>
    </Screen>
  );
}

function InfoRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  rowLabel: { fontFamily: FONTS.body, fontSize: FONT_SIZE.body, color: COLORS.textSecondary },
  rowValue: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.textPrimary, maxWidth: '60%', textAlign: 'right' },
});
