import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useTranslation } from 'react-i18next';

/** Keeps the web document's title, description and `lang` in sync with the active language. */
export const useDocumentMetadata = (): void => {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }

    document.documentElement.lang = i18n.language;
    document.title = t('meta.title');

    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.appendChild(description);
    }
    description.content = t('meta.description');
  }, [i18n.language, t]);
};
