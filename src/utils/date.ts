const UTC_TIME_ZONE = 'UTC';

/**
 * All content dates are stored as ISO 8601 strings in UTC and formatted in UTC,
 * so every visitor sees the same month regardless of their own time zone.
 */
export const formatMonthYear = (isoDate: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: UTC_TIME_ZONE,
  }).format(new Date(isoDate));

export const formatDateRange = (startIsoDate: string, endIsoDate: string, locale: string): string =>
  `${formatMonthYear(startIsoDate, locale)} – ${formatMonthYear(endIsoDate, locale)}`;

export const getUtcYear = (isoDate: string): number => new Date(isoDate).getUTCFullYear();

export const formatYearRange = (startIsoDate: string, endIsoDate: string): string =>
  `${getUtcYear(startIsoDate)} – ${getUtcYear(endIsoDate)}`;

export const getCurrentUtcYear = (): number => new Date().getUTCFullYear();
