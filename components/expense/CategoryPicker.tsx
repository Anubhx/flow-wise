import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from '@/components/ui/Icon';
import { COLORS, RADIUS, SPACING, TYPE } from '@/constants';

interface CategoryPickerProps {
  options: { id: string; label: string; color: string; bgColor: string }[];
  value: string | null;
  onChange: (id: string) => void;
}

/** Cards for every category, so none is hidden behind a scroll. */
export default function CategoryPicker({ options, value, onChange }: CategoryPickerProps) {
  return (
    <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Category">
      {options.map(c => {
        const selected = c.id === value;
        return (
          <View key={c.id} style={styles.cell}>
            <TouchableOpacity
              testID={`category.${c.id}`}
              style={[styles.card, selected && { borderColor: c.color, backgroundColor: c.bgColor }]}
              onPress={() => onChange(c.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={c.label}
            >
              <Icon name={c.id} color={c.color} size={24} />
              <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2}>{c.label}</Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -SPACING.xxs },
  cell: { width: '20%', padding: SPACING.xxs },
  card: {
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xxs,
    paddingHorizontal: 2,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceElevated,
  },
  label: { ...TYPE.micro, color: COLORS.textPrimary },
});
