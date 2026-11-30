import { BOOKING_API_URL, BOOKING_TIMEOUT_MS, IS_BOOKING_MOCKED, REQUEST_TIMEOUT_MS } from './config';
import { BookingError, type Availability, type Booking, type BookingErrorCode, type BookingRequest } from './types';

type ApiFailure = { ok: false; error?: BookingErrorCode };
type AvailabilityResponse = ({ ok: true } & Availability) | ApiFailure;
type BookingResponse = { ok: true; booking: Booking } | ApiFailure;

const KNOWN_ERRORS: readonly BookingErrorCode[] = ['invalid', 'slot_taken', 'rate_limited', 'daily_full', 'verification', 'server', 'network'];

const request = async <T extends { ok: boolean }>(url: string, init?: RequestInit, timeoutMs = REQUEST_TIMEOUT_MS): Promise<Extract<T, { ok: true }>> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  let data: T | ApiFailure | null;
  try {
    response = await fetch(url, { ...init, signal: controller.signal });
    data = response.ok ? ((await response.json().catch(() => null)) as T | ApiFailure | null) : null;
  } catch {
    throw new BookingError('network');
  } finally {
    clearTimeout(timeout);
  }
  if (!response.ok) throw new BookingError('server');

  if (!data || !data.ok) {
    const code = (data as ApiFailure | null)?.error;
    throw new BookingError(code && KNOWN_ERRORS.includes(code) ? code : 'server');
  }
  return data as Extract<T, { ok: true }>;
};

const remoteApi = {
  async fetchAvailability(): Promise<Availability> {
    const data = await request<AvailabilityResponse>(`${BOOKING_API_URL}?action=availability`);
    return { slotMinutes: data.slotMinutes, slots: [...data.slots].sort() };
  },

  async createBooking(body: BookingRequest): Promise<Booking> {
    // text/plain keeps this a "simple" request: Apps Script cannot answer a CORS preflight.
    const data = await request<BookingResponse>(
      BOOKING_API_URL,
      {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
      },
      // The backend may wait for its lock, then talk to Calendar and Gmail: give up later than for reads,
      // so a booking that went through is not reported as a network error.
      BOOKING_TIMEOUT_MS,
    );
    return data.booking;
  },
};

/**
 * Development stand-in mirroring the backend's working hours (backend/booking/Code.gs),
 * with a few slots already "taken". Istanbul is UTC+3, so the hours below are UTC:
 * weekdays 18:00-21:00 local (office hours 09:00-18:00 stay closed), weekends 10:00-18:00 local.
 */
const MOCK_HOURS_UTC = {
  weekday: [[15, 18]],
  weekend: [[7, 15]],
} as const;

const mockApi = {
  async fetchAvailability(): Promise<Availability> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const slotMinutes = 30;
    const slots: string[] = [];
    const earliest = Date.now() + 12 * 60 * 60 * 1000;
    const today = new Date();
    for (let offset = 0; offset <= 21; offset++) {
      const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + offset));
      const weekday = day.getUTCDay();
      const ranges = weekday === 0 || weekday === 6 ? MOCK_HOURS_UTC.weekend : MOCK_HOURS_UTC.weekday;
      for (const [from, to] of ranges) {
        for (let hour = from; hour < to; hour += slotMinutes / 60) {
          const start = day.getTime() + hour * 60 * 60 * 1000;
          const isTaken = (offset * 7 + hour * 2) % 5 === 0;
          if (start >= earliest && !isTaken) slots.push(new Date(start).toISOString());
        }
      }
    }
    return { slotMinutes, slots };
  },

  async createBooking(body: BookingRequest): Promise<Booking> {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const end = new Date(new Date(body.start).getTime() + 30 * 60 * 1000).toISOString();
    return { start: body.start, end, meetUrl: null };
  },
};

export const bookingApi = IS_BOOKING_MOCKED ? mockApi : remoteApi;
