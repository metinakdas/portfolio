import '@/i18n';

import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { ClickTracker } from '@/components/ClickTracker';
import { CursorTrail } from '@/components/ui/CursorTrail';
import { FONT_SOURCES } from '@/constants/fontSources';
import { colors } from '@/constants/theme';
import { HomeScreen } from '@/features/home/HomeScreen';
import { NotFoundScreen } from '@/features/not-found/NotFoundScreen';
import { useDocumentMetadata } from '@/hooks/useDocumentMetadata';

/**
 * Dismisses the first-load screen drawn by public/index.html (web only). If its
 * script did not run (blocked or failed to load), the screen is removed directly
 * so it can never stay on top of the page.
 */
const dismissFirstLoadScreen = (): void => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return;
  }
  const loader = (window as Window & { __loader?: { finish: () => void } }).__loader;
  if (loader) {
    loader.finish();
  } else {
    document.getElementById('app-loader')?.remove();
  }
};

/** The site has one page. On web any other address shows the not-found screen. */
const isHomeAddress = (): boolean => Platform.OS !== 'web' || typeof window === 'undefined' || /^\/(index\.html)?$/.test(window.location.pathname);

/**
 * The whole app: one page, no router. (The site is a single scrolling page;
 * a navigation library would only add weight to the first load.)
 *
 * NOTE: the planned blog page will probably need the router that was removed
 * here (Expo Router, about 580 KB of first-load JavaScript). To bring it back:
 * `npx expo install expo-router react-native-screens react-native-safe-area-context`,
 * set "main" to "expo-router/entry" in package.json, add the expo-router plugin to
 * app.json, and move this screen into src/app/ (_layout, index, +not-found).
 */
export function App() {
  const [areFontsLoaded, fontError] = useFonts(FONT_SOURCES);
  const [isHome, setIsHome] = useState(isHomeAddress);

  useDocumentMetadata(!isHome);

  const areFontsSettled = areFontsLoaded || Boolean(fontError);

  // The first-load screen never holds the page back: it starts fading the moment the page can draw.
  useEffect(() => {
    if (areFontsSettled) {
      dismissFirstLoadScreen();
    }
  }, [areFontsSettled]);

  // Pictures are part of the page, not things to drag out of it (Firefox ignores the CSS for this).
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }
    const stopImageDrag = (event: DragEvent) => {
      if (event.target instanceof Element && event.target.closest('img, svg, canvas, video')) {
        event.preventDefault();
      }
    };
    document.addEventListener('dragstart', stopImageDrag);
    return () => document.removeEventListener('dragstart', stopImageDrag);
  }, []);

  if (!areFontsSettled) {
    return null;
  }

  const goHome = () => {
    window.history.replaceState(null, '', '/');
    setIsHome(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar style="dark" />
      {isHome ? <HomeScreen /> : <NotFoundScreen onGoHome={goHome} />}
      <CursorTrail />
      <ClickTracker />
    </View>
  );
}
