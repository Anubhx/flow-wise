import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { COLORS, SPACING } from '@/constants';
import { useTopInset } from '@/hooks/useTopInset';

interface ScreenProps {
  children: React.ReactNode;
  /** For screens with text fields: keeps the focused field above the keyboard. */
  avoidKeyboard?: boolean;
  /** For `modal` routes. iOS shows those as a card that starts below the status bar. */
  modal?: boolean;
}

/** Page background and status-bar clearance for every screen without a coloured top. */
export default function Screen({ children, avoidKeyboard = false, modal = false }: ScreenProps) {
  const inset = useTopInset();
  const paddingTop = modal && Platform.OS === 'ios' ? SPACING.xs : inset;
  const style = [styles.screen, { paddingTop }];
  if (!avoidKeyboard) return <View style={style}>{children}</View>;
  return (
    <KeyboardAvoidingView style={style} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {children}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: COLORS.background } });
