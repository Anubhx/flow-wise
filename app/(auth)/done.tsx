import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Button from '@/components/ui/Button';
import Icon, { type IconName } from '@/components/ui/Icon';
import Screen from '@/components/ui/Screen';
import { COLORS, SPACING, TYPE } from '@/constants';
import { useAuthStore } from '@/store/useAuthStore';

const NEXT: { icon: IconName; text: string }[] = [
  { icon: 'plus', text: 'Add an expense each time you pay. It takes a few seconds.' },
  { icon: 'home', text: 'Home shows what is left to spend today.' },
  { icon: 'target', text: 'Set a goal when there is something to save for.' },
];

/** Last setup step. Finishing it is what opens the app. */
export default function DoneScreen() {
  const router = useRouter();
  const { profile, setOnboardingComplete } = useAuthStore();
  const firstName = profile?.name?.split(' ')[0];

  const finish = () => {
    setOnboardingComplete();
    router.replace('/(tabs)');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          {firstName ? `You're all set, ${firstName}` : "You're all set"}
        </Text>
        {NEXT.map(n => (
          <View key={n.text} style={styles.row} accessible>
            <Icon name={n.icon} color={COLORS.primary} size={24} />
            <Text style={styles.text}>{n.text}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Go to Home" onPress={finish} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', gap: SPACING.xl, paddingHorizontal: SPACING.screenHorizontal, paddingVertical: SPACING.xl },
  title: { ...TYPE.title, fontSize: 28, lineHeight: 36, color: COLORS.textPrimary, marginBottom: SPACING.xs },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  text: { ...TYPE.body, color: COLORS.textSecondary, flex: 1 },
  footer: { paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.sm, paddingBottom: SPACING.xxxl },
});
