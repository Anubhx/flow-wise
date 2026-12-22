import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { BANKS } from '@/utils/banks';
import { useAuthStore } from '@/store/useAuthStore';
import Icon from '@/components/ui/Icon';
import Screen from '@/components/ui/Screen';
import Button from '@/components/ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS } from '@/constants';


export default function BankScreen() {
  const router = useRouter();
  const { profile, setProfile } = useAuthStore();
  const [selectedBank, setSelectedBank] = useState<string>(profile?.bank ?? 'sbi');

  const next = (bank?: string) => {
    if (profile) setProfile({ ...profile, bank });
    router.push('/(auth)/budget');
  };

  const selected = BANKS.find(b => b.id === selectedBank);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="back" color={COLORS.textPrimary} size={22} />
          </TouchableOpacity>
          <Text style={styles.stepLabel}>Step 2 of 3</Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => next(undefined)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.skipRight}>Skip for now</Text>
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text style={styles.title}>Link your bank</Text>
        <Text style={styles.subtitle}>Pick your main bank · auto-sync coming soon</Text>

        {/* Bank list */}
        <View style={styles.bankList}>
          {BANKS.map(b => {
            const isSelected = selectedBank === b.id;
            return (
              <TouchableOpacity accessibilityRole="button"
                key={b.id}
                style={[styles.bankCard, isSelected && styles.bankCardActive]}
                onPress={() => setSelectedBank(b.id)}
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={b.subtitle}
                activeOpacity={0.75}
              >
                {/* Icon */}
                <View style={[styles.bankIconBox, { backgroundColor: b.color }]}>
                  <View style={[styles.bankDot, { backgroundColor: b.dot }]} />
                </View>

                {/* Info */}
                <View style={styles.bankInfo}>
                  <Text style={styles.bankName}>{b.name}</Text>
                  <Text style={styles.bankSubtitle}>{b.subtitle}</Text>
                </View>

                {/* Radio */}
                <View style={[styles.radioOuter, isSelected && styles.radioOuterActive]}>
                  {isSelected && <View style={styles.radioInner} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Manual link */}
        <View style={styles.manualRow}>
          <Text style={styles.manualText}>Or </Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => next(undefined)}>
            <Text style={styles.manualLink}>enter manually</Text>
          </TouchableOpacity>
          <Text style={styles.manualText}> — skip for now</Text>
        </View>
      </ScrollView>

      {/* Footer CTA */}
      <View style={styles.footer}>
        <Button
          label={selected ? `Continue with ${selected.name}` : 'Select a bank'}
          onPress={() => next(selectedBank)}
          disabled={!selected}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.md,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
  },
  skipRight: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
  },
  title: {
    fontFamily: FONTS.displayBold,
    fontSize: 30,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    marginBottom: 28,
  },
  bankList: {
    gap: 12,
  },
  bankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.borderEmphasized,
    gap: 14,
  },
  bankCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryBg,
  },
  bankIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bankDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  bankInfo: {
    flex: 1,
  },
  bankName: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  bankSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.borderControl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.background,
  },
  manualRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  manualText: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
  },
  manualLink: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.primary,
  },
  footer: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: 40,
    paddingTop: 12,
  },
});
