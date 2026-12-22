import { View, Text, TouchableOpacity, StyleSheet, TextInput, ScrollView, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Icon from '@/components/ui/Icon';
import { GOAL_ICONS, goalIcon } from '@/utils/goalIcon';
import ScreenHeader from '@/components/ui/ScreenHeader';
import Screen from '@/components/ui/Screen';
import Button from '@/components/ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS } from '@/constants';

const GOAL_COLORS = [
  COLORS.primary,
  COLORS.warning,
  '#F472B6', // pink
  '#A78BFA', // purple
  '#60A5FA', // blue
];

export default function AddGoalScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;

  const [name, setName] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [icon, setIcon] = useState<string>('target');
  const [selectedColor, setSelectedColor] = useState(GOAL_COLORS[0]);

  useEffect(() => {
    if (!id) return;
    db.getFirstAsync<any>(`SELECT * FROM goals WHERE id = ?`, [Number(id)]).then(g => {
      if (!g) return;
      setName(g.name);
      setAmountStr(String(g.target_amount / 100));
      setIcon(goalIcon(g.icon));
      setSelectedColor(g.color || GOAL_COLORS[0]);
    });
  }, [id]);

  const handleSave = async () => {
    const targetAmountRupees = parseFloat(amountStr) || 0;
    const targetPaise = Math.round(targetAmountRupees * 100);

    if (!name.trim() || targetPaise <= 0) return;

    try {
      if (isEdit) {
        // status follows the numbers: raising the target re-opens a completed goal
        await db.runAsync(
          `UPDATE goals SET name = ?, target_amount = ?, icon = ?, color = ?,
             status = CASE WHEN saved_amount >= ? THEN 'completed' ELSE 'active' END
           WHERE id = ?`,
          [name.trim(), targetPaise, icon, selectedColor, targetPaise, Number(id)]
        );
      } else {
        await db.runAsync(
          `INSERT INTO goals (name, target_amount, icon, color) VALUES (?, ?, ?, ?)`,
          [name.trim(), targetPaise, icon, selectedColor]
        );
      }
      router.back();
    } catch (e) {
      console.warn('Failed to save goal', e);
      Alert.alert('Not saved', 'Your goal was not saved. Try again.');
    }
  };

  const isValid = name.trim().length > 0 && parseFloat(amountStr) > 0;

  return (
    <Screen avoidKeyboard modal>
      <ScreenHeader title={isEdit ? 'Edit goal' : 'New goal'} leave="close" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.card}>
          <Text style={styles.label}>Goal name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Goa Trip"
            placeholderTextColor={COLORS.textTertiary}
            value={name}
              accessibilityLabel="Goal name"
            onChangeText={setName}
            maxLength={30}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Target amount</Text>
          <View style={styles.amountInputContainer}>
            <Text style={styles.currencyPrefix}>₹</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor={COLORS.textTertiary}
              value={amountStr}
              accessibilityLabel="Target amount in rupees"
              onChangeText={setAmountStr}
              keyboardType="number-pad"
              maxLength={10}
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Icon</Text>
          <View style={styles.iconGrid}>
            {GOAL_ICONS.map(i => (
              <TouchableOpacity
                key={i.id}
                style={[styles.iconOption, icon === i.id && { borderColor: selectedColor }]}
                onPress={() => setIcon(i.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: icon === i.id }}
                accessibilityLabel={i.label}
              >
                <Icon name={i.id} color={icon === i.id ? selectedColor : COLORS.textSecondary} size={24} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Colour</Text>
          <View style={styles.colorRow}>
            {GOAL_COLORS.map(c => (
              <TouchableOpacity accessibilityRole="button"
                key={c}
                style={[styles.colorBubble, { backgroundColor: c }, selectedColor === c && styles.colorBubbleActive]}
                onPress={() => setSelectedColor(c)}
                accessibilityState={{ selected: selectedColor === c }}
                accessibilityLabel={`Colour ${GOAL_COLORS.indexOf(c) + 1} of ${GOAL_COLORS.length}`}
              >
                {selectedColor === c && <Icon name="check" color={COLORS.background} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>

      </ScrollView>

      <View style={styles.footer}>
        <Button label={isEdit ? 'Save changes' : 'Create goal'} onPress={handleSave} disabled={!isValid} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },
  backButton: { padding: SPACING.xs },
  title: {
    fontFamily: FONTS.displayMedium,
    fontSize: FONT_SIZE.h3,
    color: COLORS.textPrimary,
  },
  scrollContent: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.huge,
  },
  card: {
    marginBottom: SPACING.xl,
  },
  label: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderControl,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderControl,
  },
  currencyPrefix: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 24,
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  amountInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    fontFamily: FONTS.bodyMedium,
    fontSize: 24,
    color: COLORS.textPrimary,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  iconOption: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  colorBubble: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorBubbleActive: {
    borderColor: COLORS.textPrimary,
  },
  footer: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: SPACING.huge,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
