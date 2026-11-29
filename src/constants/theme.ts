import { Platform } from 'react-native';

/** Site palette. */
export const colors = {
  black: '#000000',
  ink: '#212121',
  white: '#FFFFFF',
  /** Decorative grey (borders, dots). Too light for text on white: use `grayText` there. */
  gray: '#B9B9B9',
  /** Secondary text: 5.3:1 on white (WCAG AA needs 4.5:1). */
  grayText: '#6B6B6B',
  lightGray: '#D4D4D4',
  surface: '#F4F4F4',
  blue: '#0B99FF',
  cardBlue: '#038FEE',
  orange: '#FF6638',
  yellow: '#EBD22F',
  lime: '#DDFC69',
  limeSoft: '#D9F462',
  mint: '#DFF6F3',
  skySoft: '#CFE8FF',
  peachSoft: '#FFD8CA',
  butterSoft: '#F7EDA6',
  lavenderSoft: '#E4DAFF',
  error: '#D92D20',
} as const;

/** Titan One covers the Turkish letters (ş, ğ, ı, İ), so both languages use one face. */
const displayFamily = 'TitanOne_400Regular';

/** Knewave lacks some Turkish letters (ğ); on web they fall back to Inter Tight. */
const scriptFamily = Platform.select({
  web: 'Knewave_400Regular, InterTight_700Bold',
  default: 'Knewave_400Regular',
});

export const fonts = {
  display: displayFamily,
  script: scriptFamily,
  /** Handwritten notes (Caveat covers Turkish letters). */
  hand: 'Caveat_700Bold',
  regular: 'InterTight_400Regular',
  medium: 'InterTight_500Medium',
  semiBold: 'InterTight_600SemiBold',
  bold: 'InterTight_700Bold',
} as const;

/** Viewport widths (px) where the layout changes. */
export const breakpoints = {
  mobile: 767,
  tablet: 991,
} as const;

/** Height (rem) of the desktop top bar (also how far it covers the page when scrolling to a section). */
export const DESKTOP_NAV_HEIGHT_REM = 7;

/** Height (rem) of the phone top bar. */
export const NAVBAR_HEIGHT_REM = 5;

export type ColorName = keyof typeof colors;
