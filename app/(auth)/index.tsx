import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Button from '@/components/ui/Button';
import Screen from '@/components/ui/Screen';
import { APP, COLORS, FONTS, RADIUS, SPACING, TYPE } from '@/constants';

/** First screen for signed-out people: the offer, and an example of the answer Home gives. */
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.wordmark}>{APP.name}</Text>
        <Text style={styles.headline} accessibilityRole="header">Know what you can spend today</Text>
        <Text style={styles.body}>
          Log what you spend. FlowWise works out what is left for today, and for the rest of the month.
        </Text>

        <View style={styles.example} accessible accessibilityLabel="Example: ₹850 left to spend today">
          <Text style={styles.exampleLabel}>Example</Text>
          <Text style={styles.exampleAmount} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2}>₹850</Text>
          <Text style={styles.exampleCaption}>left to spend today</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Get started" onPress={() => router.push('/(auth)/features')} />
        <Button label="I have an account" kind="secondary" onPress={() => router.push('/(auth)/sign-in')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.md, paddingBottom: SPACING.xl },
  wordmark: { ...TYPE.title, color: COLORS.primary },
  headline: { fontFamily: FONTS.displayMedium, fontSize: 36, lineHeight: 44, color: COLORS.textPrimary, marginTop: SPACING.xxl },
  body: { ...TYPE.body, color: COLORS.textSecondary, marginTop: SPACING.md },
  example: { backgroundColor: COLORS.primary, borderRadius: RADIUS.card, padding: SPACING.xl, marginTop: SPACING.xxl },
  exampleLabel: { ...TYPE.small, color: COLORS.onFill },
  exampleAmount: { ...TYPE.amountHero, fontSize: 72, lineHeight: 80, letterSpacing: -3, color: COLORS.onFill },
  exampleCaption: { ...TYPE.heading, color: COLORS.onFill },
  footer: { paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.sm, paddingBottom: SPACING.xxxl, gap: SPACING.sm },
});
