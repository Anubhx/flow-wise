import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import Icon, { type IconName } from '@/components/ui/Icon';
import { COLORS, RADIUS, SPACING, TYPE } from '@/constants';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  /** Read instead of the label when the label is short, such as "3" */
  accessibilityLabel?: string;
}

/** One choice in a row of a few. Selected is light, so mint stays with the main button. */
export default function Chip({ label, selected, onPress, icon, accessibilityLabel }: ChipProps) {
  const color = selected ? COLORS.onFill : COLORS.textPrimary;
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.selected]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={accessibilityLabel ?? label}
    >
      {icon && <Icon name={icon} color={color} size={18} />}
      <Text style={[styles.label, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 48,
    minWidth: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
    backgroundColor: COLORS.surfaceElevated,
  },
  selected: { backgroundColor: COLORS.textPrimary, borderColor: COLORS.textPrimary },
  label: { ...TYPE.bodyStrong },
});
