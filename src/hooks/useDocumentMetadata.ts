import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useTranslation } from 'react-i18next';

/**
 * Keeps the web document's title, description and `lang` in sync with the active
 * language. On the not-found screen the title says so and search engines are told
 * not to index the address.
 */
export const useDocumentMetadata = (isNotFound = false): void => {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }

    document.documentElement.lang = i18n.language;
    document.title = isNotFound ? `${t('notFound.title')} | Metin Akdaş` : t('meta.title');

    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    // index.html ships "index, follow"; a not-found address served from it (SPA fallback) must still say noindex.
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = isNotFound ? 'noindex' : 'index, follow';

    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.appendChild(description);
    }
    description.content = t('meta.description');
  }, [i18n.language, isNotFound, t]);
};
