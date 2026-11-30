import { storage } from '@/utils/storage';

import type { Booking, IsoDateTime } from './types';

/** A booked call kept in this browser so a returning visitor can find the Meet link again. */
export interface SavedBooking {
  start: IsoDateTime;
  end: IsoDateTime;
  meetUrl: string;
}

const STORAGE_KEY = 'booking.upcoming.v1';

/** Only a Google Meet address becomes a link, whatever the backend (or old stored data) says. */
export const toMeetUrl = (url: unknown): string | null => (typeof url === 'string' && /^https:\/\/meet\.google\.com\/[a-z0-9-]+$/i.test(url) ? url : null);

/** Keeps only the time and the Meet link; the visitor's name and e-mail are never stored. */
export function saveBooking(booking: Booking): void {
  const meetUrl = toMeetUrl(booking.meetUrl);
  if (!meetUrl) return;
  const saved: SavedBooking = { start: booking.start, end: booking.end, meetUrl };
  storage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

export function forgetBooking(): void {
  storage.removeItem(STORAGE_KEY);
}

/** The saved call if it has not ended yet; an ended or unreadable entry is removed. */
export function loadUpcomingBooking(now = Date.now()): SavedBooking | null {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<SavedBooking>;
    const meetUrl = toMeetUrl(data.meetUrl);
    const start = typeof data.start === 'string' ? Date.parse(data.start) : NaN;
    const end = typeof data.end === 'string' ? Date.parse(data.end) : NaN;
    if (meetUrl && !isNaN(start) && end > now) return { start: data.start as string, end: data.end as string, meetUrl };
  } catch {
    // Unreadable entry: dropped below.
  }
  forgetBooking();
  return null;
}
