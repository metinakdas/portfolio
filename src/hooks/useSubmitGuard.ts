import { useCallback, useState } from 'react';

/** Nobody reads a form, fills it in and sends it this fast (ms); scripts do. */
const MIN_FILL_TIME = 2000;

/**
 * Simple client-side spam guard for forms: returns a function giving how many
 * milliseconds are left until two seconds have passed since the form appeared
 * (0 after that). Callers hold a submission back for that long; they never
 * drop it, so a quick visitor (autofill) is not left without a response. It
 * complements the hidden honeypot field of the booking form.
 */
export const useSubmitGuard = (): (() => number) => {
  const [shownAt] = useState(() => Date.now());
  return useCallback(() => Math.max(0, MIN_FILL_TIME - (Date.now() - shownAt)), [shownAt]);
};
