import i18n, { changeLanguage as changeI18nLanguage, use as addI18nPlugin } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { storage } from '@/utils/storage';

import en from './locales/en.json';
import tr from './locales/tr.json';

export const SUPPORTED_LANGUAGES = ['en', 'tr'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/** Every first visit opens in Turkish (owner's decision); the visitor's choice is then remembered. */
export const DEFAULT_LANGUAGE: AppLanguage = 'tr';
const LANGUAGE_STORAGE_KEY = 'app.language';

const isSupportedLanguage = (value: string | null | undefined): value is AppLanguage => SUPPORTED_LANGUAGES.includes(value as AppLanguage);

/** The visitor's saved choice, otherwise Turkish. (Not the device language: crawlers would then see English while the page's meta tags are Turkish.) */
const resolveInitialLanguage = (): AppLanguage => {
  const storedLanguage = storage.getItem(LANGUAGE_STORAGE_KEY);
  return isSupportedLanguage(storedLanguage) ? storedLanguage : DEFAULT_LANGUAGE;
};

// The named helpers are bound to the default instance (i18next binds its methods).
void addI18nPlugin(initReactI18next).init({
  resources: {
    en: { translation: en },
    tr: { translation: tr },
  },
  lng: resolveInitialLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: SUPPORTED_LANGUAGES,
  interpolation: { escapeValue: false },
  returnNull: false,
});

export const getCurrentLanguage = (): AppLanguage => (isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE);

export const changeLanguage = async (language: AppLanguage): Promise<void> => {
  await changeI18nLanguage(language);
  storage.setItem(LANGUAGE_STORAGE_KEY, language);
};

export default i18n;
