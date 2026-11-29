import { useTranslation } from 'react-i18next';

import { OWNER_TIME_ZONE_ALIASES } from './config';
import { formatTime, getOwnerOffsetDifference, getOwnerTime } from './time';
import type { IsoDateTime } from './types';

/**
 * Texts for slot times: the visitor's own clock first, plus Turkey time when
 * the two differ ("07:00", "TR 10:00"), and the time zone note under the flow.
 */
export const useBookingTimeText = (visitorTimeZone: string) => {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const isInTurkey = OWNER_TIME_ZONE_ALIASES.includes(visitorTimeZone);

  /** "10:00" on the visitor's clock. */
  const slotTime = (slot: IsoDateTime) => formatTime(slot, language, visitorTimeZone);

  /** "TR 10:00" (with "(+1)" when that is already the next day in Turkey), or null when the clocks agree. */
  const ownerTimeLabel = (slot: IsoDateTime): string | null => {
    if (isInTurkey || getOwnerOffsetDifference(slot, visitorTimeZone) === 0) return null;
    const { time, dayShift } = getOwnerTime(slot, language, visitorTimeZone);
    const shift = dayShift ? ` (${dayShift > 0 ? '+' : ''}${dayShift})` : '';
    return `${t('booking.ownerTime', { time })}${shift}`;
  };

  /** "07:00 (TR 10:00)" or just "10:00". */
  const slotTimeWithOwner = (slot: IsoDateTime) => {
    const owner = ownerTimeLabel(slot);
    return owner ? `${slotTime(slot)} (${owner})` : slotTime(slot);
  };

  /** "Times are in Turkey time" / "Time zone: Europe/London (3 h behind Turkey)". */
  const describeTimeZone = (at: IsoDateTime | number = Date.now()) => {
    if (isInTurkey) return t('booking.timeZoneTurkey');
    const difference = getOwnerOffsetDifference(at, visitorTimeZone);
    if (difference === 0) return t('booking.timeZoneSame', { timeZone: visitorTimeZone });
    const hours = new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(Math.abs(difference) / 60);
    return t(difference < 0 ? 'booking.timeZoneBehind' : 'booking.timeZoneAhead', { timeZone: visitorTimeZone, hours });
  };

  return { slotTime, ownerTimeLabel, slotTimeWithOwner, describeTimeZone };
};
