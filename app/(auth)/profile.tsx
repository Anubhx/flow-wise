import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, ScrollView, Platform, Image
} from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useClerk, useUser } from '@clerk/clerk-expo';
import { useSQLiteContext } from 'expo-sqlite';
import { confirmSignOut } from '@/services/signOut';
import { useAuthStore } from '@/store/useAuthStore';
import * as ImagePicker from 'expo-image-picker';
import Icon from '@/components/ui/Icon';
import Screen from '@/components/ui/Screen';
import Button from '@/components/ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS } from '@/constants';

const PERSONAS = [
  { id: 'first_jobber', label: 'First jobber' },
  { id: 'freelancer', label: 'Freelancer' },
  { id: 'student', label: 'Student' },
] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useUser();
  const db = useSQLiteContext();
  const { signOut } = useClerk();
  const { profile, setProfile } = useAuthStore();

  // Pre-fill from Clerk user if available
  const [name, setName] = useState(profile?.name || user?.fullName || '');
  const [email, setEmail] = useState(user?.primaryEmailAddress?.emailAddress || '');
  const [persona, setPersona] = useState<string>(profile?.persona ?? 'first_jobber');
  const [avatarUri, setAvatarUri] = useState<string | null>(
    user?.imageUrl || null
  );

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });

    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSignOut = () => confirmSignOut(db, signOut, () => router.replace('/(auth)'));

  const handleContinue = () => {
    if (!name.trim()) return;
    setProfile({ ...profile, name: name.trim(), email, persona: persona as any, avatarUri });
    router.push('/(auth)/bank');
  };

  return (
    <Screen avoidKeyboard>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header row */}
        <View style={styles.headerRow}>
          <Text style={styles.stepLabel}>Step 1 of 3</Text>
          <TouchableOpacity
            onPress={handleSignOut}
            style={styles.signOut}
            accessibilityRole="button"
          >
            <Text style={styles.stepLabel}>Sign out</Text>
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text style={styles.title}>Set up profile</Text>
        <Text style={styles.subtitle}>Personalize your experience</Text>

        {/* Avatar */}
        <TouchableOpacity accessibilityRole="button" style={styles.avatarWrapper} onPress={handlePickImage} activeOpacity={0.8}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Icon name="person" color={COLORS.primary} size={40} />
            </View>
          )}
          <Text style={styles.avatarLabel}>Tap to add photo</Text>
        </TouchableOpacity>

        {/* Full Name */}
        <Text style={styles.inputLabel}>Full name</Text>
        <TextInput
          style={[styles.input, styles.inputActive]}
          placeholder="Your name"
          placeholderTextColor={COLORS.textTertiary}
          value={name}
              accessibilityLabel="Full name"
          onChangeText={setName}
          autoCapitalize="words"
        />

        {/* Email */}
        <Text style={styles.inputLabel}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="name@email.com"
          placeholderTextColor={COLORS.textTertiary}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
              accessibilityLabel="Email"
          onChangeText={setEmail}
          editable={!user?.primaryEmailAddress}
        />

        {/* Persona */}
        <Text style={styles.inputLabel}>I am a</Text>
        <View style={styles.personaRow}>
          {PERSONAS.map(p => (
            <TouchableOpacity accessibilityRole="button"
              key={p.id}
              style={[styles.personaChip, persona === p.id && styles.personaChipActive]}
              onPress={() => setPersona(p.id)}
              accessibilityState={{ selected: persona === p.id }}
              activeOpacity={0.75}
            >
              <Text style={[styles.personaText, persona === p.id && styles.personaTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Continue button */}
        <View style={styles.footer}>
          <Button label="Continue" onPress={handleContinue} disabled={!name.trim()} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.md,
    paddingBottom: 48,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: SPACING.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  signOut: {
    minHeight: 44,
    justifyContent: 'center',
  },
  stepLabel: {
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
    marginBottom: 30,
  },
  avatarWrapper: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primaryBg,
    borderWidth: 2.5,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2.5,
    borderColor: COLORS.primary,
    marginBottom: 10,
  },
  avatarLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 14,
    color: COLORS.primary,
  },
  inputLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.textTertiary,
    marginBottom: 8,
    marginTop: 18,
  },
  input: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.lg,
    paddingVertical: 15,
    paddingHorizontal: 18,
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    borderWidth: 1.5,
    borderColor: COLORS.borderControl,
  },
  inputActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryBg,
  },
  personaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  personaChip: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1.5,
    borderColor: COLORS.borderEmphasized,
    alignItems: 'center',
  },
  personaChipActive: {
    backgroundColor: COLORS.primaryBg,
    borderColor: COLORS.primary,
  },
  personaText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  personaTextActive: {
    color: COLORS.primary,
  },
});
