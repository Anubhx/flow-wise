import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, type StyleProp, type ViewStyle } from 'react-native';
import Icon, { type IconName } from '@/components/ui/Icon';
import { COLORS, RADIUS, SPACING, TYPE } from '@/constants';

interface ButtonProps {
  label: string;
  onPress: () => void;
  /** primary: the one main action. secondary: outlined. danger: delete. onFill: dark, on a coloured panel. */
  kind?: 'primary' | 'secondary' | 'danger' | 'onFill';
  icon?: IconName;
  busy?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export default function Button({ label, onPress, kind = 'primary', icon, busy, disabled, style, testID }: ButtonProps) {
  const color = { primary: COLORS.onFill, secondary: COLORS.textPrimary, danger: COLORS.danger, onFill: COLORS.primary }[kind];
  const off = !!(disabled || busy);
  return (
    <TouchableOpacity
      testID={testID}
      style={[styles.base, styles[kind], off && styles.off, style]}
      activeOpacity={0.8}
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy: !!busy }}
      accessibilityLabel={label}
    >
      {busy ? <ActivityIndicator color={color} /> : (
        <>
          {icon && <Icon name={icon} color={color} />}
          <Text style={[styles.label, { color }]}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  primary: { backgroundColor: COLORS.primary },
  secondary: { borderColor: COLORS.borderControl },
  danger: { borderColor: COLORS.danger },
  onFill: { backgroundColor: COLORS.onFill },
  off: { opacity: 0.6 },
  label: { ...TYPE.bodyStrong, textAlign: 'center' },
});
