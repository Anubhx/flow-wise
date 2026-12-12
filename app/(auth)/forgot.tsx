import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useSignIn } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS } from '@/constants';

export default function ForgotPasswordScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendCode = async () => {
    if (!isLoaded || !email.trim()) return;
    setLoading(true);
    setError('');
    try {
      await signIn.create({ strategy: 'reset_password_email_code', identifier: email.trim() });
      setStep('reset');
    } catch (err: any) {
      setError(err.errors?.[0]?.message || 'Could not send a reset code. Check the email and try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!isLoaded || code.length < 6 || password.length < 8) return;
    setLoading(true);
    setError('');
    try {
      const result = await signIn.attemptFirstFactor({ strategy: 'reset_password_email_code', code, password });
      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        // AuthGate routes to onboarding or tabs once the session is active
      } else {
        setError('Could not finish the reset. Please try again.');
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || 'Invalid code or password.');
    } finally {
      setLoading(false);
    }
  };

  const onEmail = step === 'email';
  const canSubmit = onEmail ? email.trim().length > 0 : code.length >= 6 && password.length >= 8;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{onEmail ? 'Forgot password?' : 'Reset password'}</Text>
        <Text style={styles.subtitle}>
          {onEmail ? "Enter your email and we'll send you a 6-digit code." : `Enter the code sent to ${email.trim()} and choose a new password.`}
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {onEmail ? (
          <>
            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="name@email.com"
              placeholderTextColor={COLORS.textSecondary}
            />
          </>
        ) : (
          <>
            <Text style={styles.label}>Verification code</Text>
            <TextInput
              style={styles.input}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="123456"
              placeholderTextColor={COLORS.textSecondary}
            />
            <Text style={[styles.label, { marginTop: SPACING.lg }]}>New password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="Min 8 characters"
              placeholderTextColor={COLORS.textSecondary}
            />
            <TouchableOpacity onPress={sendCode} style={{ marginTop: SPACING.md }}>
              <Text style={styles.link}>Resend code</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          style={[styles.button, (!canSubmit || loading) && { opacity: 0.5 }]}
          disabled={!canSubmit || loading}
          onPress={onEmail ? sendCode : resetPassword}
        >
          {loading ? <ActivityIndicator color={COLORS.background} /> : (
            <Text style={styles.buttonText}>{onEmail ? 'Send code' : 'Reset password'}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0F14' },
  scroll: { flexGrow: 1, paddingHorizontal: SPACING.screenHorizontal, paddingTop: SPACING.screenTop + SPACING.md },
  back: { width: 44, height: 44, justifyContent: 'center', marginBottom: SPACING.lg },
  backIcon: { color: COLORS.textPrimary, fontSize: 32 },
  title: { fontFamily: FONTS.display, fontSize: FONT_SIZE.h1, color: COLORS.textPrimary, marginBottom: SPACING.xs },
  subtitle: { fontFamily: FONTS.body, fontSize: FONT_SIZE.body, color: COLORS.textSecondary, marginBottom: SPACING.xxl },
  error: { color: COLORS.danger, fontFamily: FONTS.bodyMedium, marginBottom: SPACING.md },
  label: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.bodySmall, color: COLORS.textPrimary, marginBottom: SPACING.xs },
  input: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.borderEmphasized, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, paddingHorizontal: SPACING.md, color: COLORS.textPrimary, fontFamily: FONTS.body },
  link: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.bodySmall, color: COLORS.primary },
  button: { backgroundColor: COLORS.primary, paddingVertical: SPACING.md, borderRadius: RADIUS.xl, alignItems: 'center', marginTop: SPACING.xl },
  buttonText: { fontFamily: FONTS.bodyMedium, fontSize: FONT_SIZE.body, color: COLORS.background },
});
