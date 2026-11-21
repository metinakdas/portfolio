import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { storage } from '@/utils/storage';

import en from './locales/en.json';
import tr from './locales/tr.json';

export const SUPPORTED_LANGUAGES = ['en', 'tr'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: AppLanguage = 'en';
const LANGUAGE_STORAGE_KEY = 'app.language';

const isSupportedLanguage = (value: string | null | undefined): value is AppLanguage =>
  SUPPORTED_LANGUAGES.includes(value as AppLanguage);

/** Order of precedence: user's saved choice, device language, default. */
const resolveInitialLanguage = (): AppLanguage => {
  const storedLanguage = storage.getItem(LANGUAGE_STORAGE_KEY);
  if (isSupportedLanguage(storedLanguage)) {
    return storedLanguage;
  }

  const deviceLanguage = getLocales()[0]?.languageCode;
  return isSupportedLanguage(deviceLanguage) ? deviceLanguage : DEFAULT_LANGUAGE;
};

void i18n.use(initReactI18next).init({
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

export const getCurrentLanguage = (): AppLanguage =>
  isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE;

export const changeLanguage = async (language: AppLanguage): Promise<void> => {
  await i18n.changeLanguage(language);
  storage.setItem(LANGUAGE_STORAGE_KEY, language);
};

export default i18n;
