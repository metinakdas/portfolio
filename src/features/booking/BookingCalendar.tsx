import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { UNSELECTABLE } from '@/utils/layout';

import { addMonths, buildMonthGrid, formatDayNumber, formatLongDay, formatMonthTitle, getWeekdayLabels } from './time';
import type { DayKey, MonthKey } from './types';

interface BookingCalendarProps {
  month: MonthKey;
  minMonth: MonthKey;
  maxMonth: MonthKey;
  onMonthChange: (month: MonthKey) => void;
  availableDays: ReadonlySet<DayKey>;
  selectedDay: DayKey | null;
  onSelectDay: (day: DayKey) => void;
}

type HoverState = { hovered?: boolean; pressed: boolean };

function MonthArrow({ direction, isDisabled, onPress }: { direction: 'previous' | 'next'; isDisabled: boolean; onPress: () => void }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const size = 2.25 * rem;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(direction === 'previous' ? 'booking.previousMonth' : 'booking.nextMonth')}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={(state) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: isDisabled ? colors.lightGray : colors.black,
          cursor: isDisabled ? 'not-allowed' : 'pointer',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: !isDisabled && (state as HoverState).hovered ? colors.limeSoft : colors.white,
        },
      ]}
    >
      <Svg width={rem} height={rem} viewBox="0 0 24 24">
        <Path
          d={direction === 'previous' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}
          stroke={isDisabled ? colors.lightGray : colors.black}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}

/** Monday-first month grid; only days with a free slot can be picked. */
export function BookingCalendar({
  month,
  minMonth,
  maxMonth,
  onMonthChange,
  availableDays,
  selectedDay,
  onSelectDay,
}: BookingCalendarProps) {
  const { i18n } = useTranslation();
  const { rem } = useBreakpoint();
  const language = i18n.language;

  const cells = useMemo(() => buildMonthGrid(month), [month]);
  const weekdays = useMemo(() => getWeekdayLabels(language), [language]);
  const cellSize = 2.6 * rem;

  return (
    <View style={[{ gap: 0.9 * rem }, UNSELECTABLE]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <MonthArrow direction="previous" isDisabled={month <= minMonth} onPress={() => onMonthChange(addMonths(month, -1))} />
        <AppText variant="h4" accessibilityLiveRegion="polite" style={{ fontSize: 1.2 * rem, textTransform: 'capitalize' }}>
          {formatMonthTitle(month, language)}
        </AppText>
        <MonthArrow direction="next" isDisabled={month >= maxMonth} onPress={() => onMonthChange(addMonths(month, 1))} />
      </View>

      <View style={{ flexDirection: 'row' }}>
        {weekdays.map((weekday) => (
          <AppText key={weekday} variant="label" style={{ flex: 1, textAlign: 'center', color: colors.grayText, textTransform: 'capitalize' }}>
            {weekday}
          </AppText>
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 0.3 * rem }}>
        {cells.map((day, index) => {
          if (!day) return <View key={`pad-${index}`} style={{ width: `${100 / 7}%`, height: cellSize }} />;

          const isAvailable = availableDays.has(day);
          const isSelected = day === selectedDay;
          return (
            <View key={day} style={{ width: `${100 / 7}%`, height: cellSize, alignItems: 'center', justifyContent: 'center' }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={formatLongDay(day, language)}
                accessibilityState={{ disabled: !isAvailable, selected: isSelected }}
                disabled={!isAvailable}
                onPress={() => onSelectDay(day)}
                style={(state) => [
                  {
                    width: cellSize,
                    height: cellSize,
                    maxWidth: '94%',
                    borderRadius: cellSize / 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: isAvailable ? 'pointer' : 'not-allowed',
                    borderWidth: isAvailable ? 2 : 0,
                    borderColor: colors.black,
                    backgroundColor: isSelected
                      ? colors.black
                      : !isAvailable
                        ? 'transparent'
                        : (state as HoverState).hovered
                          ? colors.limeSoft
                          : colors.white,
                  },
                ]}
              >
                <AppText
                  style={{
                    fontFamily: isAvailable ? fonts.bold : fonts.medium,
                    fontSize: rem,
                    color: isSelected ? colors.white : isAvailable ? colors.black : colors.lightGray,
                  }}
                >
                  {formatDayNumber(day)}
                </AppText>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
