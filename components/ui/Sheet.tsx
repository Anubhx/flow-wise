import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated, BackHandler, Easing, Keyboard, KeyboardAvoidingView, PanResponder, Platform, Pressable, StyleSheet, View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ANIMATION, COLORS, RADIUS, SPACING } from '@/constants';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useTopInset } from '@/hooks/useTopInset';

interface SheetProps {
  /** Called once the sheet has finished leaving. */
  onClosed: () => void;
  /** Gets a `close` that animates the sheet away first. */
  children: (close: () => void) => React.ReactNode;
}

/**
 * Bottom sheet for a `transparentModal` route. Closes by dragging the handle,
 * tapping outside, the Android back button, or the `close` its content is given.
 */
export default function Sheet({ onClosed, children }: SheetProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const top = useTopInset();
  const reduced = useReduceMotion();
  const shown = useRef(new Animated.Value(0)).current; // 0 away, 1 open
  const drag = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);

  const move = useCallback((toValue: number, done?: () => void) => {
    Animated.timing(shown, {
      toValue,
      duration: ANIMATION.duration.move,
      easing: Easing.bezier(0.2, 0, 0, 1),
      useNativeDriver: true,
    }).start(done);
  }, [shown]);

  useEffect(() => { move(1); }, [move]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (reduced) onClosed();
    else move(0, onClosed);
  }, [move, onClosed, reduced]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => sub.remove();
  }, [close]);

  // The home indicator is covered while the keyboard is up, so its space is not needed
  const [keyboard, setKeyboard] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboard(true));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboard(false));
    return () => { show.remove(); hide.remove(); };
  }, []);

  const closeRef = useRef(close);
  closeRef.current = close;
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
    onPanResponderRelease: (_, g) => {
      if (g.dy > 100 || g.vy > 0.8) closeRef.current();
      else Animated.timing(drag, { toValue: 0, duration: ANIMATION.duration.change, useNativeDriver: true }).start();
    },
    onPanResponderTerminate: () => drag.setValue(0),
  })).current;

  const slide = shown.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: top + SPACING.xs }]} // never under the status bar, however little room is left
      behavior={Platform.OS === 'web' ? undefined : 'padding'}
      accessibilityViewIsModal
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, { opacity: shown }]}>
        {/* The sheet has its own Close button, so this one stays out of screen readers */}
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} testID="sheet-scrim" />
      </Animated.View>
      <Animated.View
        style={[
          styles.sheet,
          { paddingBottom: keyboard ? SPACING.sm : Math.max(insets.bottom, SPACING.md) },
          reduced ? { opacity: shown } : { transform: [{ translateY: Animated.add(slide, drag) }] },
        ]}
      >
        <View style={styles.handleArea} {...pan.panHandlers}>
          <View style={styles.handle} />
        </View>
        {children(close)}
        {/* Carries the sheet's colour down behind the keyboard's rounded corners */}
        {keyboard && <View style={styles.underKeyboard} pointerEvents="none" />}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { backgroundColor: COLORS.scrim },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.card,
    borderTopRightRadius: RADIUS.card,
    paddingHorizontal: SPACING.screenHorizontal,
    flexShrink: 1, // gives way to the keyboard
  },
  underKeyboard: { position: 'absolute', left: 0, right: 0, top: '100%', height: 500, backgroundColor: COLORS.surface },
  handleArea: { alignItems: 'center', paddingTop: SPACING.sm, paddingBottom: SPACING.xs, marginHorizontal: -SPACING.screenHorizontal },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.borderControl },
});
