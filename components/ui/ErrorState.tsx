import { StyleSheet, Text, View } from 'react-native';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import { COLORS, SPACING, TYPE } from '@/constants';

/** Shown in place of content that failed to load. Says what failed and offers a retry. */
export default function ErrorState({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <Icon name="warning" color={COLORS.danger} size={32} />
      <Text style={styles.title}>{what} didn't load</Text>
      <Button label="Try again" kind="secondary" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.huge, paddingHorizontal: SPACING.screenHorizontal },
  title: { ...TYPE.heading, color: COLORS.textPrimary, textAlign: 'center' },
});
