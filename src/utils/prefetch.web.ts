import { Image as RNImage } from 'react-native';

import { images } from '@/assets/images';
import { LOTTIE, RIVE } from '@/constants/animations';
import { breakpoints } from '@/constants/theme';
import { TECH_GROUPS } from '@/data/techStack';

type Connection = { saveData?: boolean; effectiveType?: string; downlink?: number };

/** Below this (KB/s, measured on the main script) the connection is treated as slow. */
const SLOW_THROUGHPUT = 250;

/**
 * True when downloading ahead would get in the visitor's way instead of
 * helping: they asked to save data, or the connection is slow. Chromium
 * reports the connection; elsewhere (Safari, Firefox) the speed is worked out
 * from how fast the page's own main script arrived.
 */
const isConstrainedConnection = (): boolean => {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  if (connection?.saveData) {
    return true;
  }
  if (connection?.effectiveType && /2g|3g/.test(connection.effectiveType)) {
    return true;
  }
  if (typeof connection?.downlink === 'number' && connection.downlink > 0 && connection.downlink < 2) {
    return true;
  }
  const script = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).find((entry) => /\/_expo\/static\/js\/web\/index-/.test(entry.name));
  // From the cache (a return visit) there is nothing to measure.
  if (script && script.transferSize > 50000) {
    const seconds = (script.responseEnd - script.responseStart) / 1000;
    if (seconds > 0 && script.transferSize / 1024 / seconds < SLOW_THROUGHPUT) {
      return true;
    }
  }
  return false;
};

/**
 * Downloads, without running anything, what the sections below the first
 * screen need to come alive: the Lottie library, the yoga animation's data
 * and the lift's Rive file. They are then in the browser's cache by the time
 * those sections are built, instead of starting to download only then.
 */
export const prefetchBelowTheFold = (): void => {
  // The popups open from the first screen: their frames (a few KB each) are fetched on every connection.
  prefetchImages([images.popup.bgForm, images.popup.bgSoon, images.popup.mascotSoon]);
  // On a slow connection the first screen's own video and animations need the line for themselves.
  if (isConstrainedConnection()) {
    return;
  }
  void import('lottie-web').catch(() => undefined);
  // The tool icons are tiny, but there are 26 of them: fetched one by one only when their shelf is
  // built, they used to pop in late and unevenly.
  prefetchImages(TECH_GROUPS.flatMap((group) => group.items.map((tech) => tech.logo)));
  // The dev server sends `no-store`: fetching ahead there would only download everything twice.
  if (__DEV__) {
    return;
  }
  const urls: string[] = [LOTTIE.yoga.src];
  if (window.innerWidth > breakpoints.mobile) {
    urls.push(RIVE.elevatorDesktop.src);
  }
  urls.forEach((url) => void fetch(url, { priority: 'low' } as RequestInit).catch(() => undefined));
};

/** Kept alive on purpose: while these exist, the browser hands the same pictures to the page without asking the network again. */
const warmImages: HTMLImageElement[] = [];

/**
 * Loads small pictures ahead of time (the tool icons, for example), so that
 * the section that shows them never draws empty tiles first. Bundled assets
 * (`require(...)`) and `{ uri }` sources are accepted.
 */
export const prefetchImages = (sources: readonly unknown[]): void => {
  sources.forEach((source) => {
    const uri =
      typeof source === 'number'
        ? RNImage.resolveAssetSource(source)?.uri
        : typeof source === 'string'
          ? source
          : (source as { uri?: string } | null)?.uri;
    if (!uri) {
      return;
    }
    const image = new window.Image();
    image.decoding = 'async';
    image.src = uri;
    warmImages.push(image);
  });
};

/** Parts of the page that are built a little after the rest (see ElevatorTrack) are picked up by these later passes (ms). */
const LATE_PASSES = [0, 1500, 4000] as const;

/**
 * Once the whole page has been built: fetch every picture on it now, in the
 * background, instead of each one only when the visitor scrolls near it. Only
 * the pictures this screen size really uses are in the page, so nothing extra
 * is downloaded; by the time the visitor gets down there, they are in place.
 * Left out on slow or data-saving connections, where pictures keep loading as
 * the visitor comes near them.
 */
export const loadRestOfPageNow = (): void => {
  if (isConstrainedConnection()) {
    return;
  }
  LATE_PASSES.forEach((delay) =>
    setTimeout(() => {
      document.querySelectorAll<HTMLImageElement>('#root img[loading="lazy"]').forEach((image) => {
        image.loading = 'eager';
      });
    }, delay),
  );
  // The dev server sends `no-store`: fetching animation files ahead there would only download them twice.
  if (__DEV__) {
    return;
  }
  // Phones show one pigeon; desktop shows all three.
  const animations: string[] = window.innerWidth <= breakpoints.mobile ? [RIVE.dove3.src] : [RIVE.dove1.src, RIVE.dove2.src, RIVE.dove3.src];
  animations.forEach((url) => void fetch(url, { priority: 'low' } as RequestInit).catch(() => undefined));
};
