import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useUser, useClerk } from '@clerk/clerk-expo';
import * as ImagePicker from 'expo-image-picker';
import { useSQLiteContext } from 'expo-sqlite';
import { confirmSignOut } from '@/services/signOut';
import Icon from '@/components/ui/Icon';
import ScreenHeader from '@/components/ui/ScreenHeader';
import Screen from '@/components/ui/Screen';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS, CURRENCY, APP } from '@/constants';
import { useAuthStore } from '@/store/useAuthStore';

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useUser();
  const { signOut } = useClerk();
  const db = useSQLiteContext();

  const profile = useAuthStore(st => st.profile);
  const [stats, setStats] = useState<{ saved: number; activeGoals: number; mood: number | null } | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const g = await db.getFirstAsync<{ saved: number | null; active: number }>(
          `SELECT SUM(saved_amount) AS saved, SUM(CASE WHEN status != 'completed' THEN 1 ELSE 0 END) AS active FROM goals`
        );
        const m = await db.getFirstAsync<{ score: number }>(`SELECT score FROM mood_entries ORDER BY week_start DESC LIMIT 1`);
        setStats({ saved: g?.saved ?? 0, activeGoals: g?.active ?? 0, mood: m?.score ?? null });
      })().catch(e => console.warn('Profile stats failed', e));
    }, [db])
  );

  const handleSignOut = () => confirmSignOut(db, signOut, () => router.replace('/(auth)/sign-in'));

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && user) {
      try {
        const file = {
          uri: result.assets[0].uri,
          type: 'image/jpeg',
          name: 'avatar.jpg',
        };
        // @ts-ignore - Clerk SDK might have slightly diff typing for file
        await user.setProfileImage({ file });
      } catch (err) {
        console.error('Failed to update profile image', err);
        Alert.alert('Error', 'Failed to update profile image');
      }
    }
  };

  const userName = profile?.name || user?.fullName || user?.firstName || 'User';

  return (
    <Screen>
      <ScreenHeader title="Profile" />

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Section A: Profile Header */}
        <View style={styles.profileInfo}>
          <TouchableOpacity accessibilityRole="button" onPress={pickImage} accessibilityLabel="Change profile photo" style={styles.avatarContainer}>
            {user?.imageUrl ? (
              <Image source={{ uri: user.imageUrl }} style={styles.avatarLarge} />
            ) : (
              <View style={[styles.avatarLarge, styles.avatarFallbackLarge]}>
                <Text style={styles.avatarInitialLarge}>{userName.charAt(0)}</Text>
              </View>
            )}
            <View style={styles.editBadge}>
              <Icon name="edit" color={COLORS.textPrimary} size={16} />
            </View>
          </TouchableOpacity>
          <Text style={styles.profileName}>{userName}</Text>
          <Text style={styles.profileEmail}>{user?.primaryEmailAddress?.emailAddress}</Text>
        </View>

        {/* Section B: Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats ? CURRENCY.format(stats.saved) : '—'}</Text>
            <Text style={styles.statLabel}>Total saved</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats?.activeGoals ?? '—'}</Text>
            <Text style={styles.statLabel}>Active goals</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats?.mood ?? '—'}</Text>
            <Text style={styles.statLabel}>Mood score</Text>
          </View>
        </View>

        {/* Section C: Account */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.cardGroup}>
            <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => router.push('/profile/personal')}>
              <Text style={styles.rowLabel}>Personal info</Text>
              <RowEnd value={userName} />
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => router.push('/profile/budget-edit')}>
              <Text style={styles.rowLabel}>Income and budget</Text>
              <RowEnd value="Edit" />
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => router.push('/profile/notifications')}>
              <Text style={styles.rowLabel}>Notifications</Text>
              <RowEnd value="Manage" />
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={styles.row} onPress={() => router.push('/transaction/all')}>
              <Text style={styles.rowLabel}>All transactions</Text>
              <RowEnd value="View" />
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={[styles.row, { borderBottomWidth: 0 }]} onPress={() => router.push('/profile/settings')}>
              <Text style={styles.rowLabel}>Settings and about</Text>
              <RowEnd />
            </TouchableOpacity>
          </View>
        </View>

        {/* Section E: Sign Out */}
        <TouchableOpacity accessibilityRole="button" style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>

        {/* Section F: Version */}
        <Text style={styles.versionText}>
          {APP.name} v{APP.version} • Made in Bengaluru
        </Text>
      </ScrollView>
    </Screen>
  );
}

function RowEnd({ value }: { value?: string }) {
  return (
    <View style={styles.rowEnd}>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      <Icon name="chevron" color={COLORS.textSecondary} size={16} />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: SPACING.huge,
  },
  profileInfo: {
    alignItems: 'center',
    marginVertical: SPACING.xxl,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  avatarFallbackLarge: {
    backgroundColor: COLORS.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialLarge: {
    fontFamily: FONTS.displayBold,
    fontSize: 40,
    color: COLORS.primary,
  },
  editBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.surfaceElevated,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  profileName: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.h2,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  profileEmail: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    justifyContent: 'space-between',
    marginBottom: SPACING.xxxl,
  },
  statCard: {
    width: '31%',
    backgroundColor: COLORS.surfaceElevated,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  statValue: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.h3,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  statLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  sectionTitle: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  cardGroup: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  rowLabel: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
  },
  rowEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
  },
  rowValue: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
  },
  signOutBtn: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.dangerBg,
    paddingVertical: SPACING.lg,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    marginTop: SPACING.xl,
  },
  signOutText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.body,
    color: COLORS.danger,
  },
  versionText: {
    textAlign: 'center',
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: SPACING.xxl,
  }
});
