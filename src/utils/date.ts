/** A calendar month stored as an ISO date in UTC, e.g. `2025-02-01T00:00:00Z`. */
export type IsoDate = `${number}-${number}-${number}T00:00:00Z`;

export interface Period {
  start: IsoDate;
  /** `null` while the period is ongoing. */
  end: IsoDate | null;
}

/** "Feb 2025" / "Şub 2025", always read in UTC so no time zone shifts the month. */
export const formatMonthYear = (date: IsoDate, language: string): string =>
  new Intl.DateTimeFormat(language, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(date));

/** "Feb 2025 – Present" style range. */
export const formatPeriod = ({ start, end }: Period, language: string, presentLabel: string): string =>
  `${formatMonthYear(start, language)} – ${end ? formatMonthYear(end, language) : presentLabel}`;
