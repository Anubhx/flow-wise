/**
 * Web showcase bridge. The app runs inside an <iframe> on the showcase page.
 *  - app → page: reports the current screen so the side panels can explain it
 *  - page → app: lets the page jump to any screen / restart the flow
 */
import { useEffect } from 'react';
import { Alert } from 'react-native';
import { useRouter, useSegments, usePathname } from 'expo-router';
import { demoSetSignedIn, demoIsSignedIn } from './clerk-expo';
import { useAuthStore } from '@/store/useAuthStore';

// react-native-web's Alert.alert is a no-op, which would silently swallow every
// confirmation in the app (delete, sign out...). Map it onto native browser dialogs.
(Alert as any).alert = (title: string, message?: string, buttons?: any[]) => {
  const text = [title, message].filter(Boolean).join('\n\n');
  if (!buttons || buttons.length <= 1) {
    window.alert(text);
    buttons?.[0]?.onPress?.();
    return;
  }
  const cancel = buttons.find(b => b.style === 'cancel');
  const action = [...buttons].reverse().find(b => b.style !== 'cancel') ?? buttons[buttons.length - 1];
  if (window.confirm(text)) action.onPress?.();
  else cancel?.onPress?.();
};

// phone-like look: no desktop scrollbars inside the frame
if (typeof document !== 'undefined' && !document.getElementById('demo-noscroll')) {
  const st = document.createElement('style');
  st.id = 'demo-noscroll';
  st.textContent = 'html,body{overflow:hidden!important}*{scrollbar-width:none}*::-webkit-scrollbar{display:none}';
  document.head.appendChild(st);
}

const post = (msg: object) => {
  try { window.parent?.postMessage({ source: 'flowwise-app', ...msg }, window.location.origin); } catch {}
};

export default function DemoBridge() {
  const router = useRouter();
  const segments = useSegments();
  const pathname = usePathname();

  // app → page
  useEffect(() => {
    post({ type: 'route', key: segments.join('/'), pathname });
  }, [segments.join('/'), pathname]);

  // page → app
  useEffect(() => {
    const onMessage = async (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const m = e.data;
      if (!m || m.source !== 'flowwise-shell') return;
      const store = useAuthStore.getState();

      if (m.type === 'reset') {
        store.reset();
        await demoSetSignedIn(false);
        router.replace('/(auth)');
        return;
      }
      if (m.type === 'goto') {
        const isAuthScreen = String(m.href).startsWith('/(auth)');
        if (isAuthScreen) {
          if (demoIsSignedIn()) await demoSetSignedIn(false);
          router.replace(m.href);
        } else {
          if (!demoIsSignedIn()) {
            store.setProfile({ name: 'Aarav Mehta', email: 'aarav@example.com', persona: 'first_jobber', bank: 'hdfc' });
            store.setOnboardingComplete();
            await demoSetSignedIn(true);
          }
          router.replace('/(tabs)');
          // push nested screens on top of Home so the back button behaves
          if (m.href !== '/(tabs)' && !String(m.href).startsWith('/(tabs)')) {
            setTimeout(() => router.push(m.href), 60);
          } else if (m.href !== '/(tabs)') {
            setTimeout(() => router.navigate(m.href), 60);
          }
        }
      }
    };
    window.addEventListener('message', onMessage);
    post({ type: 'ready' });
    return () => window.removeEventListener('message', onMessage);
  }, [router]);

  return null;
}
