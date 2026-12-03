import { useEffect } from 'react';
import { Platform } from 'react-native';

import { trackEvent } from '@/utils/analytics';
import { CLICKABLE, DISABLED } from '@/utils/clickable';

/** Where on the page a click happened: the section (Section's data-section), the menu bar, a popup, or "page" (the hero, floating buttons). */
const placeOf = (element: Element): string => {
  if (element.closest('#site-nav')) return 'menu';
  if (element.closest('[aria-modal="true"], [role="dialog"]')) return 'popup';
  return element.closest('[data-section]')?.getAttribute('data-section') ?? 'page';
};

/** Links leaving the site are recorded by where they go (host only, no path or query); mail links as "email". */
const destinationOf = (element: Element): string | undefined => {
  const href = element.closest('a[href]')?.getAttribute('href');
  if (!href) return undefined;
  if (/^mailto:/i.test(href)) return 'email';
  try {
    const url = new URL(href, window.location.href);
    return url.origin === window.location.origin ? undefined : url.hostname;
  } catch {
    return undefined;
  }
};

/**
 * Records every click on something clickable (buttons, links, the playful wall and
 * bench items) in the visitor statistics, named by its visible text or accessible
 * name, with the part of the page it is in. Only fixed page text is sent, never
 * what a visitor typed. Web only; renders nothing.
 */
export function ClickTracker() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest(CLICKABLE) : null;
      if (!target || target.closest(DISABLED) || target.closest('input, textarea, select, [contenteditable="true"]')) {
        return;
      }
      const label = (target.getAttribute('aria-label') || target.textContent || '').replace(/\s+/g, ' ').trim();
      if (!label) {
        return;
      }
      const data: Record<string, string> = { place: placeOf(target) };
      const destination = destinationOf(target);
      if (destination) data.to = destination;
      trackEvent(label, data);
    };
    document.addEventListener('click', onClick, { capture: true, passive: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
