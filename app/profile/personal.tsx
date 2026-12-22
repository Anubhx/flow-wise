import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useUser } from '@clerk/clerk-expo';
import { useAuthStore } from '@/store/useAuthStore';
import { BANKS } from '@/utils/banks';
import Icon from '@/components/ui/Icon';
import ScreenHeader from '@/components/ui/ScreenHeader';
import Screen from '@/components/ui/Screen';
import Button from '@/components/ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, ONBOARDING } from '@/constants';

export default function PersonalInfoScreen() {
  const router = useRouter();
  const { user } = useUser();
  const { profile, setProfile } = useAuthStore();

  const [name, setName] = useState(profile?.name ?? user?.fullName ?? '');
  const [persona, setPersona] = useState<string | undefined>(profile?.persona);
  const [bank, setBank] = useState<string | undefined>(profile?.bank);

  const email = user?.primaryEmailAddress?.emailAddress ?? profile?.email ?? '—';
  const valid = name.trim().length > 0;

  const save = async () => {
    if (!valid) return;
    setProfile({
      ...(profile ?? { name: '' }),
      name: name.trim(),
      persona: persona as any,
      bank,
    });
    // best effort: keep the Clerk account name in step
    try {
      const [first, ...rest] = name.trim().split(' ');
      await user?.update({ firstName: first, lastName: rest.join(' ') });
    } catch (e) {
      console.warn('Clerk name update failed', e);
    }
    router.back();
  };

  return (
    <Screen avoidKeyboard>
      <ScreenHeader title="Personal info" />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Full name</Text>
        <TextInput
          style={styles.input}
          value={name}
              accessibilityLabel="Full name"
          onChangeText={setName}
          placeholder="Your name"
          placeholderTextColor={COLORS.textTertiary}
          maxLength={40}
        />

        <Text style={styles.label}>Email</Text>
        <View style={[styles.input, { justifyContent: 'center' }]}>
          <Text style={styles.readonly}>{email}</Text>
        </View>

        <Text style={styles.label}>I am a</Text>
        <View style={styles.chips}>
          {ONBOARDING.personas.map(p => (
            <TouchableOpacity accessibilityRole="button" key={p.id} onPress={() => setPersona(p.id)} accessibilityState={{ selected: persona === p.id }} style={[styles.chip, persona === p.id && styles.chipActive]}>
              <Text style={[styles.chipText, persona === p.id && styles.chipTextActive]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Main bank</Text>
        <View style={styles.chips}>
          {BANKS.map(b => (
            <TouchableOpacity accessibilityRole="button" key={b.id} onPress={() => setBank(bank === b.id ? undefined : b.id)} accessibilityState={{ selected: bank === b.id }} style={[styles.chip, bank === b.id && styles.chipActive]}>
              <Text style={[styles.chipText, bank === b.id && styles.chipTextActive]}>{b.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Save changes" onPress={save} disabled={!valid} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.md, paddingBottom: SPACING.md },
  backBtn: { width: 40, padding: SPACING.xs },
  title: { fontFamily: FONTS.displayMedium, fontSize: FONT_SIZE.h3, color: COLORS.textPrimary },
  scroll: { paddingHorizontal: SPACING.screenHorizontal, paddingBottom: SPACING.huge },
  label: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.label, color: COLORS.textTertiary, marginTop: SPACING.xl, marginBottom: SPACING.sm },
  input: { backgroundColor: COLORS.surfaceElevated, borderRadius: RADIUS.card, borderWidth: 1, borderColor: COLORS.borderControl, paddingHorizontal: SPACING.md, height: 52, fontFamily: FONTS.body, fontSize: FONT_SIZE.body, color: COLORS.textPrimary },
  readonly: { fontFamily: FONTS.body, fontSize: FONT_SIZE.body, color: COLORS.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, borderRadius: RADIUS.pill, backgroundColor: COLORS.surfaceElevated, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primaryBg, borderColor: COLORS.primary },
  chipText: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.primary },
  footer: { padding: SPACING.screenHorizontal, paddingBottom: SPACING.xl },
});
