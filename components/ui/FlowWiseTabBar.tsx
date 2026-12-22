import { StyleSheet, TouchableOpacity, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon, { type IconName } from '@/components/ui/Icon';
import { COLORS, SPACING } from '@/constants';

/** Order, icons and measurements follow the approved design in design/nav.svg. */
const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Home', icon: 'home' },
  insights: { label: 'Insights', icon: 'chart' },
  spend: { label: 'Spend', icon: 'card' },
  goals: { label: 'Goals', icon: 'target' },
};
const BUTTON = 67;
const GAP = 5;

/** Floating pill of round tabs. The selected one is mint with a solid icon. */
export function FlowWiseTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.area, { paddingBottom: Math.max(insets.bottom, SPACING.md) }]}>
      <View style={styles.pill} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const selected = state.index === index;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!selected && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };

          return (
            <TouchableOpacity
              key={route.key}
              style={[styles.tab, selected && styles.tabSelected]}
              activeOpacity={0.8}
              onPress={onPress}
              onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={tab.label}
            >
              <Icon name={tab.icon} color={COLORS.onFill} size={30} filled={selected} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { alignItems: 'center', paddingTop: SPACING.xs, backgroundColor: COLORS.background },
  pill: { flexDirection: 'row', gap: GAP, padding: GAP, borderRadius: (BUTTON + GAP * 2) / 2, backgroundColor: COLORS.navBar },
  tab: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  tabSelected: { backgroundColor: COLORS.primary },
});
