import { OWNER_TIME_ZONE } from './config';
import type { DayKey, IsoDateTime, MonthKey } from './types';

/**
 * Calendar maths for the booking flow. Slots arrive as UTC instants and are
 * shown in the visitor's own time zone (with Turkey time beside them when that
 * differs); once turned into a `DayKey`, days are handled as plain UTC dates so
 * no further zone shift can happen.
 */

const offsetFormatters = new Map<string, Intl.DateTimeFormat>();

/** How many minutes `timeZone` is ahead of UTC at `instant` (DST aware). */
export const getUtcOffsetMinutes = (instant: IsoDateTime | number, timeZone: string): number => {
  let formatter = offsetFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    offsetFormatters.set(timeZone, formatter);
  }
  const date = new Date(instant);
  const parts = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, Number(part.value)]));
  const wallClockAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour % 24, parts.minute, parts.second);
  return Math.round((wallClockAsUtc - Math.floor(date.getTime() / 1000) * 1000) / 60_000);
};

/** Visitor's clock minus Turkey's clock, in minutes (negative = visitor is behind). */
export const getOwnerOffsetDifference = (instant: IsoDateTime | number, visitorTimeZone: string): number =>
  getUtcOffsetMinutes(instant, visitorTimeZone) - getUtcOffsetMinutes(instant, OWNER_TIME_ZONE);

/** Turkey's wall-clock time of a slot and how many days it lies after the visitor's date (-1, 0, +1). */
export const getOwnerTime = (instant: IsoDateTime, language: string, visitorTimeZone: string) => {
  const ownerDay = toDayKey(instant, OWNER_TIME_ZONE);
  const visitorDay = toDayKey(instant, visitorTimeZone);
  const dayShift = Math.round((Date.parse(`${ownerDay}T00:00:00Z`) - Date.parse(`${visitorDay}T00:00:00Z`)) / 86_400_000);
  return { time: formatTime(instant, language, OWNER_TIME_ZONE), dayShift };
};

export const getVisitorTimeZone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

const dayKeyFormatters = new Map<string, Intl.DateTimeFormat>();

/** The visitor-zone calendar day an instant falls on. */
export const toDayKey = (instant: IsoDateTime, timeZone: string): DayKey => {
  let formatter = dayKeyFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
    dayKeyFormatters.set(timeZone, formatter);
  }
  const parts = Object.fromEntries(formatter.formatToParts(new Date(instant)).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};

/** Slots grouped by the day they fall on for the visitor (insertion order = chronological). */
export const groupSlotsByDay = (slots: readonly IsoDateTime[], timeZone: string): Map<DayKey, IsoDateTime[]> => {
  const days = new Map<DayKey, IsoDateTime[]>();
  for (const slot of slots) {
    const key = toDayKey(slot, timeZone);
    const list = days.get(key);
    if (list) list.push(slot);
    else days.set(key, [slot]);
  }
  return days;
};

const dayKeyToDate = (day: DayKey): Date => new Date(`${day}T00:00:00Z`);

export const toMonthKey = (day: DayKey): MonthKey => day.slice(0, 7);

export const addMonths = (month: MonthKey, count: number): MonthKey => {
  const [year, monthIndex] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, monthIndex - 1 + count, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
};

/** Cells of a Monday-first month grid; `null` pads the first and last weeks. */
export const buildMonthGrid = (month: MonthKey): (DayKey | null)[] => {
  const [year, monthIndex] = month.split('-').map(Number);
  const first = new Date(Date.UTC(year, monthIndex - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();
  const leading = (first.getUTCDay() + 6) % 7;
  const cells: (DayKey | null)[] = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(`${month}-${String(day).padStart(2, '0')}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
};

/** Short weekday names, Monday first ("Pzt", "Sal", ... / "Mon", "Tue", ...). */
export const getWeekdayLabels = (language: string): string[] => {
  const formatter = new Intl.DateTimeFormat(language, { weekday: 'short', timeZone: 'UTC' });
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, index) => formatter.format(new Date(Date.UTC(2024, 0, 1 + index))));
};

export const formatMonthTitle = (month: MonthKey, language: string): string =>
  new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dayKeyToDate(`${month}-01`));

export const formatDayNumber = (day: DayKey): string => String(Number(day.slice(8, 10)));

/** "Cuma, 27 Kasım" / "Friday, November 27". */
export const formatLongDay = (day: DayKey, language: string): string =>
  new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(dayKeyToDate(day));

/** "10:30" in the visitor's zone. */
export const formatTime = (instant: IsoDateTime, language: string, timeZone: string): string =>
  new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit', timeZone }).format(new Date(instant));
