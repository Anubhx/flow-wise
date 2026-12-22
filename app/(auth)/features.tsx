import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import Icon from '@/components/ui/Icon';
import Screen from '@/components/ui/Screen';
import Button from '@/components/ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS } from '@/constants';

export default function FeaturesScreen() {
  const router = useRouter();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Icon box */}
        <View style={styles.iconBox}>
          <Icon name="target" color={COLORS.primary} size={36} />
        </View>

        {/* Headline */}
        <Text style={styles.title}>
          {'Smart goals\nthat '}
          <Text style={styles.titleAccent}>adapt.</Text>
        </Text>
        <Text style={styles.body}>
          Set a goal — Goa trip, new laptop, emergency fund. FlowWise watches your spending and tells you if you're on track in real time.
        </Text>

        {/* Goal cards */}
        <View style={styles.previewContainer}>
          {/* Goa Trip - active/selected style */}
          <View style={styles.goalCardActive}>
            <View style={styles.goalCardRow}>
              <View style={styles.goalIconBoxActive}>
                <Icon name="trip" color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.goalNameActive}>Goa Trip</Text>
              </View>
              <View style={styles.onTrackBadge}>
                <Text style={styles.onTrackText}>On track</Text>
              </View>
            </View>
            <Text style={styles.goalAmountActive}>₹ 8,000</Text>
            <View style={styles.goalProgressRow}>
              <View style={styles.progressTrackActive}>
                <View style={[styles.progressFill, { width: '53%', backgroundColor: COLORS.primary }]} />
              </View>
              <Text style={styles.goalOfText}>of ₹ 15,000</Text>
            </View>
          </View>

          {/* MacBook Pro */}
          <View style={styles.goalCard}>
            <View style={styles.goalCardRow}>
              <View style={styles.goalIconBox}>
                <Icon name="laptop" color={COLORS.info} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.goalName}>MacBook Pro</Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: '17%', backgroundColor: COLORS.info }]} />
                </View>
              </View>
              <Text style={styles.goalPercent}>17%</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom */}
      <View style={styles.footer}>
        <Button label="Next" onPress={() => router.push('/(auth)/sign-up')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.md,
  },
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: COLORS.primaryBg,
    borderWidth: 1.5,
    borderColor: COLORS.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 26,
  },
  title: {
    fontFamily: FONTS.displayBold,
    fontSize: 36,
    color: COLORS.textPrimary,
    lineHeight: 44,
    marginBottom: 14,
  },
  titleAccent: {
    color: COLORS.primary,
  },
  body: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    lineHeight: 24,
    marginBottom: 32,
  },
  previewContainer: {
    gap: 14,
  },
  // ACTIVE goal card (Goa Trip)
  goalCardActive: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.card,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  goalCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 12,
  },
  goalIconBoxActive: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F5F5F522',
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalNameActive: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
  },
  onTrackBadge: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 100,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  onTrackText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.primary,
  },
  goalAmountActive: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 28,
    color: COLORS.primary,
    marginBottom: 10,
  },
  goalProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressTrackActive: {
    flex: 1,
    height: 5,
    backgroundColor: COLORS.surfaceHover,
    borderRadius: 100,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 100,
  },
  goalOfText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  // Regular goal card (MacBook Pro)
  goalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  goalIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceHover,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalName: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  progressTrack: {
    height: 5,
    backgroundColor: COLORS.surfaceHover,
    borderRadius: 100,
    overflow: 'hidden',
  },
  goalPercent: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.info,
  },
  footer: {
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: 40,
  },
});
