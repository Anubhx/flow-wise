import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import Icon from '@/components/ui/Icon';
import { COLORS, SPACING, TYPE } from '@/constants';

interface ScreenHeaderProps {
  title: string;
  /** "back" for pushed screens, "close" for modals */
  leave?: 'back' | 'close';
  /** Optional 48 x 48 control on the right */
  right?: React.ReactNode;
}

export default function ScreenHeader({ title, leave = 'back', right }: ScreenHeaderProps) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.side}
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel={leave === 'back' ? 'Back' : 'Close'}
      >
        <Icon name={leave} color={COLORS.textPrimary} size={24} />
      </TouchableOpacity>
      <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>{title}</Text>
      <View style={styles.side}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  side: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  title: { ...TYPE.title, color: COLORS.textPrimary, flex: 1, textAlign: 'center' },
});
