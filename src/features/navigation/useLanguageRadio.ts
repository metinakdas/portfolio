import { useRef } from 'react';
import { Platform } from 'react-native';

import { changeLanguage, getCurrentLanguage, type AppLanguage } from '@/i18n';

type FocusTarget = { focus?: () => void } | null;

/**
 * Keyboard behaviour of the TR/EN radio group (the usual radio pattern): one
 * Tab stop on the checked language, Space selects, the arrow keys move to the
 * other language and select it. Returns the props for each radio button.
 */
export function useLanguageRadio(languages: readonly AppLanguage[]) {
  const current = getCurrentLanguage();
  const buttons = useRef(new Map<AppLanguage, FocusTarget>());

  const select = (language: AppLanguage) => {
    if (language !== current) {
      void changeLanguage(language);
    }
  };

  const onKeyDown = (language: AppLanguage) => (event: { key: string; preventDefault: () => void }) => {
    if (event.key === ' ') {
      event.preventDefault();
      select(language);
      return;
    }
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!step) {
      return;
    }
    event.preventDefault();
    const index = languages.indexOf(language);
    const next = languages[(index + step + languages.length) % languages.length];
    select(next);
    buttons.current.get(next)?.focus?.();
  };

  const radioProps = (language: AppLanguage) => {
    const isActive = language === current;
    return {
      ref: (node: FocusTarget) => {
        buttons.current.set(language, node);
      },
      accessibilityRole: 'radio' as const,
      'aria-checked': isActive,
      accessibilityLabel: language.toUpperCase(),
      onPress: () => select(language),
      // Web only: React Native's own key events don't carry the key.
      ...(Platform.OS === 'web' ? ({ tabIndex: isActive ? 0 : -1, onKeyDown: onKeyDown(language) } as object) : {}),
    };
  };

  return { current, radioProps };
}
