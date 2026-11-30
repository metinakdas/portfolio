/**
 * URL of the deployed Google Apps Script web app (see backend/booking/README.md),
 * set through the `EXPO_PUBLIC_BOOKING_API_URL` environment variable.
 */
export const BOOKING_API_URL = process.env.EXPO_PUBLIC_BOOKING_API_URL?.trim() ?? '';

/**
 * Cloudflare Turnstile site key (public; the matching secret lives only in the Apps Script
 * project's Script Properties as TURNSTILE_SECRET). Empty: no bot check (development).
 */
export const TURNSTILE_SITE_KEY = process.env.EXPO_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';

/** In development, without a backend URL, the flow runs against made-up slots. */
export const IS_BOOKING_MOCKED = !BOOKING_API_URL && __DEV__;

/** Production builds show the plain message form until a backend is configured. */
export const IS_BOOKING_ENABLED = Boolean(BOOKING_API_URL) || IS_BOOKING_MOCKED;

/** Metin's time zone; must match `CONFIG.timeZone` in backend/booking/Code.gs. */
export const OWNER_TIME_ZONE = 'Europe/Istanbul';
/** Zone names that are Turkey itself (the visitor needs no conversion). */
export const OWNER_TIME_ZONE_ALIASES: readonly string[] = ['Europe/Istanbul', 'Asia/Istanbul', 'Turkey'];

export const REQUEST_TIMEOUT_MS = 20_000;
/** Creating a booking can take longer (lock wait, Calendar, Gmail in backend/booking/Code.gs). */
export const BOOKING_TIMEOUT_MS = 45_000;
export const MAX_NOTES_LENGTH = 1000;
