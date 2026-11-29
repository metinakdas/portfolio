import { Easing } from 'react-native';

/**
 * GSAP-style easings, expressed with React Native's
 * Easing. GSAP's powerN equals a polynomial of degree N + 1.
 */
export const ease = {
  power1InOut: Easing.inOut(Easing.quad),
  power2Out: Easing.out(Easing.cubic),
  power2InOut: Easing.inOut(Easing.cubic),
  power3InOut: Easing.inOut(Easing.poly(4)),
  power4Out: Easing.out(Easing.poly(5)),
  power4InOut: Easing.inOut(Easing.poly(5)),
  linear: Easing.linear,
} as const;

/** CSS timing functions used by the animations. */
export const cssEase = {
  /** Material "standard" curve. */
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
  /** Overshooting "back" curve used for the button pop. */
  backOut: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  decelerate: 'cubic-bezier(0, 0, 0.2, 1)',
} as const;
