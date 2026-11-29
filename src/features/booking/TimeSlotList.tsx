import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';

import type { IsoDateTime } from './types';
import { useBookingTimeText } from './useBookingTimeText';

interface TimeSlotListProps {
  slots: readonly IsoDateTime[];
  timeZone: string;
  onSelect: (slot: IsoDateTime) => void;
}

const COLUMNS = 3;

/** Free start times of the chosen day, three per row; Turkey time underneath when it differs. */
export function TimeSlotList({ slots, timeZone, onSelect }: TimeSlotListProps) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const { slotTime, ownerTimeLabel } = useBookingTimeText(timeZone);
  const half = 0.25 * rem;

  const items = slots.map((slot) => ({ slot, label: slotTime(slot), owner: ownerTimeLabel(slot) }));
  // Same pill height for the whole list, even if only some slots differ (e.g. around a DST change).
  const hasOwnerLine = items.some((item) => item.owner);

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -half, rowGap: 0.6 * rem }}>
      {items.map(({ slot, label, owner }) => (
        <View key={slot} style={{ width: `${100 / COLUMNS}%`, paddingHorizontal: half }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={owner ? `${label}, ${t('booking.ownerTimeSpoken', { time: owner })}` : label}
            onPress={() => onSelect(slot)}
            style={(state) => [
              {
                height: (hasOwnerLine ? 3.4 : 2.75) * rem,
                borderRadius: (hasOwnerLine ? 1.2 : 1.375) * rem,
                borderWidth: 2,
                borderColor: colors.black,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: (state as { hovered?: boolean }).hovered ? colors.limeSoft : colors.white,
                boxShadow: `1px 3px 0px 0px ${colors.black}`,
              },
            ]}
          >
            <AppText style={{ fontFamily: fonts.bold, fontSize: rem, lineHeight: 1.15 * rem, color: colors.black }}>{label}</AppText>
            {owner && (
              <AppText numberOfLines={1} style={{ fontFamily: fonts.medium, fontSize: 0.7 * rem, lineHeight: 0.9 * rem, color: colors.grayText }}>
                {owner}
              </AppText>
            )}
          </Pressable>
        </View>
      ))}
    </View>
  );
}
