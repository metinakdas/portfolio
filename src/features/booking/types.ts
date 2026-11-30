import type { AppLanguage } from '@/i18n';

/** An instant as an ISO 8601 string in UTC, e.g. `2026-11-27T07:00:00.000Z`. */
export type IsoDateTime = string;

/** A calendar day in the visitor's time zone, `YYYY-MM-DD`. */
export type DayKey = string;

/** A calendar month, `YYYY-MM`. */
export type MonthKey = string;

export interface Availability {
  slotMinutes: number;
  /** Start of every free slot, sorted ascending. */
  slots: IsoDateTime[];
}

export interface BookingRequest {
  start: IsoDateTime;
  name: string;
  email: string;
  notes: string;
  language: AppLanguage;
  visitorTimeZone: string;
  /** Honeypot; always empty for real visitors. */
  website: string;
  /** Cloudflare Turnstile token; empty when no site key is configured. */
  turnstileToken: string;
}

export interface Booking {
  start: IsoDateTime;
  end: IsoDateTime;
  meetUrl: string | null;
}

export type BookingErrorCode = 'invalid' | 'slot_taken' | 'rate_limited' | 'daily_full' | 'verification' | 'server' | 'network';

export class BookingError extends Error {
  readonly code: BookingErrorCode;

  constructor(code: BookingErrorCode) {
    super(`Booking request failed: ${code}`);
    this.name = 'BookingError';
    this.code = code;
  }
}
