import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useSignUp } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import Icon from '@/components/ui/Icon';
import Screen from '@/components/ui/Screen';
import Button from '@/components/ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS } from '@/constants';

export default function VerifyScreen() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onVerifyPress = async () => {
    if (!isLoaded) return;
    setLoading(true);
    setError('');

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === 'complete') {
        await setActive({ session: completeSignUp.createdSessionId });
        // AuthGate routes to setup or the app once the session is active
      } else {
        console.warn('Verification incomplete', completeSignUp.status);
        setError('Verification not complete. Please check the code.');
      }
    } catch (err: any) {
      console.warn('Verification failed', err?.errors?.[0]?.code);
      setError(err.errors?.[0]?.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen avoidKeyboard>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="back" color={COLORS.textPrimary} size={22} />
          </TouchableOpacity>
          <Text style={styles.logo}>FlowWise</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title} accessibilityRole="header">Verify email</Text>
          <Text style={styles.subtitle}>Enter the 6-digit code sent to your inbox.</Text>

          {error ? <Text style={styles.errorText} accessibilityLiveRegion="polite">{error}</Text> : null}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Verification Code</Text>
            <TextInput
              autoCapitalize="none"
              value={code}
              accessibilityLabel="Six-digit verification code"
              placeholder="123456"
              placeholderTextColor={COLORS.textSecondary}
              onChangeText={setCode}
              style={styles.input}
              keyboardType="number-pad"
              maxLength={6}
            />
          </View>

          <Button label="Verify email" busy={loading} onPress={onVerifyPress} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Didn't receive the code? </Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => signUp?.prepareEmailAddressVerification({ strategy: 'email_code' })}>
            <Text style={styles.resendLink}>Resend</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.md + SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xxxl,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  logo: {
    fontFamily: FONTS.displayBold,
    fontSize: FONT_SIZE.h2,
    color: COLORS.primary,
  },
  form: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.display,
    fontSize: FONT_SIZE.h1,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xxl,
  },
  errorText: {
    color: COLORS.danger,
    fontFamily: FONTS.bodyMedium,
    marginBottom: SPACING.md,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderControl,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    color: COLORS.textPrimary,
    fontFamily: FONTS.body,
    letterSpacing: 4,
    textAlign: 'center',
    fontSize: 24,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.xl,
  },
  footerText: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
  },
  resendLink: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.primary,
  },
});
