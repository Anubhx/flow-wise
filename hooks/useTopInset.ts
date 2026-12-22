import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Space for the status bar. The web build has none to report, but sits in a phone frame. */
export function useTopInset(): number {
  const { top } = useSafeAreaInsets();
  return Platform.OS === 'web' ? 44 : top;
}
