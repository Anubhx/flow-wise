import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useUser } from '@clerk/clerk-expo';
import { useAuthStore } from '@/store/useAuthStore';
import { BANKS } from '@/utils/banks';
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
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Personal Info</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>FULL NAME</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          placeholderTextColor={COLORS.textTertiary}
          maxLength={40}
        />

        <Text style={styles.label}>EMAIL</Text>
        <View style={[styles.input, { justifyContent: 'center' }]}>
          <Text style={styles.readonly}>{email}</Text>
        </View>

        <Text style={styles.label}>I AM A…</Text>
        <View style={styles.chips}>
          {ONBOARDING.personas.map(p => (
            <TouchableOpacity key={p.id} onPress={() => setPersona(p.id)} style={[styles.chip, persona === p.id && styles.chipActive]}>
              <Text style={[styles.chipText, persona === p.id && styles.chipTextActive]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>MAIN BANK</Text>
        <View style={styles.chips}>
          {BANKS.map(b => (
            <TouchableOpacity key={b.id} onPress={() => setBank(bank === b.id ? undefined : b.id)} style={[styles.chip, bank === b.id && styles.chipActive]}>
              <Text style={[styles.chipText, bank === b.id && styles.chipTextActive]}>{b.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.save, !valid && { opacity: 0.4 }]} disabled={!valid} onPress={save}>
          <Text style={styles.saveText}>Save changes</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.screenTop, paddingBottom: SPACING.md },
  backBtn: { width: 40, padding: SPACING.xs },
  backIcon: { color: COLORS.textPrimary, fontSize: 22 },
  title: { fontFamily: FONTS.displayMedium, fontSize: FONT_SIZE.h3, color: COLORS.textPrimary },
  scroll: { paddingHorizontal: SPACING.screenHorizontal, paddingBottom: SPACING.huge },
  label: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.label, color: COLORS.textTertiary, letterSpacing: 1.5, marginTop: SPACING.xl, marginBottom: SPACING.sm },
  input: { backgroundColor: COLORS.surfaceElevated, borderRadius: RADIUS.card, borderWidth: 1, borderColor: COLORS.borderEmphasized, paddingHorizontal: SPACING.md, height: 52, fontFamily: FONTS.body, fontSize: FONT_SIZE.body, color: COLORS.textPrimary },
  readonly: { fontFamily: FONTS.body, fontSize: FONT_SIZE.body, color: COLORS.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, borderRadius: RADIUS.pill, backgroundColor: COLORS.surfaceElevated, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primaryBg, borderColor: COLORS.primary },
  chipText: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.primary },
  footer: { padding: SPACING.screenHorizontal, paddingBottom: SPACING.xl },
  save: { backgroundColor: COLORS.primary, borderRadius: RADIUS.pill, paddingVertical: SPACING.md, alignItems: 'center' },
  saveText: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.background },
});
