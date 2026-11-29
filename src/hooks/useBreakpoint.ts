import { createContext, createElement, useContext, type PropsWithChildren } from 'react';
import { useWindowDimensions } from 'react-native';

import { breakpoints } from '@/constants/theme';

export interface Breakpoint {
  width: number;
  /** Size of 1rem in px. Every dimension in the layout is expressed in rem. */
  rem: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

/**
 * Fluid root font size:
 * - up to 767px: 16px (mobile layout), a little less on screens narrower than 384px
 * - wider (desktop): up to 1439px, the width / 90
 * - 1439px to 2100px: grows linearly from 16px to 18px
 * - above 2100px: fixed 21px
 * Because all sizes are in rem, the desktop layout scales as one picture.
 */
/** Width of the desktop design, in rem. */
const DESIGN_WIDTH_REM = 90;
/** The phone design is 22.4rem wide; with this divisor it always keeps a margin at both sides. */
const MOBILE_WIDTH_REM = 24;

export const getRem = (width: number): number => {
  // 16px on ordinary phones; on narrow ones (360px) the unit shrinks so cards don't touch the edges.
  if (width <= breakpoints.mobile) return Math.min(16, width / MOBILE_WIDTH_REM);
  const page = width;
  // The desktop design is 90rem wide: below 1440px the unit shrinks with the page so that
  // nothing at the edges (wall frames, timeline years, the bench scene) is cut off.
  if (page <= 1439) return page / DESIGN_WIDTH_REM;
  if (page <= 2100) return 16 + ((page - 1439) * 2) / (2100 - 1439);
  return 21;
};

/**
 * The menu bar switches to the phone menu below 992px (the desktop links do not fit on tablets),
 * drawn at its phone size: the page's own rem is much smaller there (width / 90).
 */
export const isCompactNav = (width: number): boolean => width <= breakpoints.tablet;
export const getNavRem = (width: number): number => (width <= breakpoints.mobile ? getRem(width) : isCompactNav(width) ? 16 : getRem(width));

/** Set by PhoneLayout: everything inside it renders its phone version. */
const PhoneLayoutContext = createContext(false);

/** Renders its children as on a phone (phone typography and sizes), whatever the window width. */
export function PhoneLayout({ children }: PropsWithChildren) {
  return createElement(PhoneLayoutContext.Provider, { value: true }, children);
}

export const useBreakpoint = (): Breakpoint => {
  const { width } = useWindowDimensions();
  const isPhoneLayout = useContext(PhoneLayoutContext);
  if (isPhoneLayout) {
    return { width, rem: getNavRem(width), isMobile: true, isTablet: false, isDesktop: false };
  }
  const isMobile = width <= breakpoints.mobile;
  const isTablet = !isMobile && width <= breakpoints.tablet;

  return { width, rem: getRem(width), isMobile, isTablet, isDesktop: !isMobile && !isTablet };
};
