import * as Linking from 'expo-linking';
import { Platform, type PressableProps } from 'react-native';

/**
 * Opens a link without leaving the site: on web, pages open in a new tab
 * (`mailto:` and other app links stay in place, they only hand over to an app);
 * on native the system opens the link as usual.
 */
export const openLink = (url: string): void => {
  if (Platform.OS === 'web' && /^https?:/i.test(url)) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  void Linking.openURL(url);
};

/**
 * Props that turn a Pressable into a link to `url`. On web, pages become a real
 * `<a href target="_blank" rel="noopener noreferrer">`, so middle click,
 * Ctrl+click, the context menu and the status bar all work; other addresses
 * (and native) open through `openLink` on press.
 */
export const linkProps = (url: string): PressableProps => {
  if (Platform.OS === 'web' && /^https?:/i.test(url)) {
    return { accessibilityRole: 'link', href: url, hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } as PressableProps;
  }
  if (Platform.OS === 'web' && /^mailto:/i.test(url)) {
    // A real anchor (same tab: it only hands over to the mail program): Enter works, as do the context menu and "copy address".
    return { accessibilityRole: 'link', href: url } as PressableProps;
  }
  return { accessibilityRole: 'link', onPress: () => openLink(url) };
};
