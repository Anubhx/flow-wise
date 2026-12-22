import { useEffect } from 'react';
import { View } from 'react-native';
import { Tabs, useSegments } from 'expo-router';
import { syncWeeklyInsight } from '@/services/notifications';
import { FlowWiseTabBar } from '@/components/ui/FlowWiseTabBar';

/**
 * Tab layout — uses fully custom FlowWiseTabBar.
 * All visual styling is handled inside FlowWiseTabBar.tsx.
 * Do not set tabBarStyle here — it's ignored when tabBar prop is used.
 */
export default function TabLayout() {
  // keep the weekly reminder scheduled for the current prefs on each launch
  useEffect(() => { syncWeeklyInsight(); }, []);

  // On Android, TalkBack would otherwise reach the tabs behind an open sheet
  const covered = (useSegments()[0] as string) !== '(tabs)';

  return (
    <View style={{ flex: 1 }} importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}>
    <Tabs
      tabBar={(props) => <FlowWiseTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index"    options={{ title: 'Home'     }} />
      <Tabs.Screen name="insights" options={{ title: 'Insights' }} />
      <Tabs.Screen name="spend"    options={{ title: 'Spend'    }} />
      <Tabs.Screen name="goals"    options={{ title: 'Goals'    }} />
    </Tabs>
    </View>
  );
}