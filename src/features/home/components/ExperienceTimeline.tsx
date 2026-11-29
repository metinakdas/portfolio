import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, fonts } from '@/constants/theme';
import type { ExperienceEntry } from '@/data/experience';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { UNSELECTABLE } from '@/utils/layout';

/** Rail position, rem from the page centre (right of the right card column). */
const RAIL_X = 42.6;
/** Right edge of the card column next to the rail, rem from the page centre. */
const CARD_EDGE = 40.24;
/** Marker distance below the top edge of its card (rem); clears the sticker on the first card. */
const MARKER_OFFSET = 8;
/** The rail runs this far above its first marker (up to today) and below its last one (rem). */
const RAIL_OVERHANG = { top: 4.2, bottom: 2.5 } as const;

export interface TimelineStop {
  entry: ExperienceEntry;
  /** Top of the entry's card, px from the section top. */
  y: number;
  /** The card sits right next to the rail, so the marker gets a connector to it. */
  isAdjacent: boolean;
}

/**
 * Vertical time rail on the right of the experience cards (desktop). It starts
 * at today (the current year, read from the clock, so it never goes stale)
 * and runs down to the oldest card. Every start year is a pill on the rail,
 * placed level with the first card of that year; cards next to the rail are
 * tied to it with a short connector.
 */
export function ExperienceTimeline({ entries }: { entries: readonly TimelineStop[] }) {
  const { rem } = useBreakpoint();
  const [currentYear] = useState(() => String(new Date().getUTCFullYear()));
  if (entries.length === 0) {
    return null;
  }

  const stops = [...entries].sort((a, b) => a.y - b.y);
  const first = stops[0].y + (MARKER_OFFSET - RAIL_OVERHANG.top) * rem;
  const last = stops[stops.length - 1].y + (MARKER_OFFSET + RAIL_OVERHANG.bottom) * rem;
  const line = 0.19 * rem;
  const dot = 1.1 * rem;

  const pill = (label: string, isToday: boolean) => (
    <View style={{ position: 'absolute', left: -2 * rem, top: -0.75 * rem, width: 4 * rem, alignItems: 'center' }}>
      <View
        style={{
          paddingVertical: 0.1 * rem,
          paddingHorizontal: 0.5 * rem,
          borderRadius: rem,
          borderWidth: line,
          borderColor: colors.black,
          backgroundColor: isToday ? colors.lime : colors.black,
        }}
      >
        <AppText numberOfLines={1} style={{ fontFamily: fonts.bold, fontSize: 0.8 * rem, lineHeight: 1.1 * rem, color: isToday ? colors.black : colors.white }}>
          {label}
        </AppText>
      </View>
    </View>
  );

  return (
    <View pointerEvents="none" style={{ ...UNSELECTABLE, position: 'absolute', top: 0, left: '50%', marginLeft: RAIL_X * rem, width: 0, zIndex: 1 }}>
      <View style={{ position: 'absolute', left: -line / 2, top: first, width: line, height: last - first, borderRadius: line, backgroundColor: colors.black }} />
      {/* Today caps the rail: always the current year. */}
      <View style={{ position: 'absolute', left: 0, top: first, width: 0, height: 0 }}>{pill(currentYear, true)}</View>
      {stops.map(({ entry, y, isAdjacent }, index) => {
        const year = entry.period.start.slice(0, 4);
        const previousYear = index === 0 ? currentYear : stops[index - 1].entry.period.start.slice(0, 4);
        const isNewYear = previousYear !== year;
        // A card away from the rail that starts no new year would only add an unexplained dot.
        if (!isNewYear && !isAdjacent) {
          return null;
        }
        return (
          <View key={entry.id} style={{ position: 'absolute', left: 0, top: y + MARKER_OFFSET * rem, width: 0, height: 0 }}>
            {isAdjacent && (
              <View style={{ position: 'absolute', right: 0, top: -line / 2, width: (RAIL_X - CARD_EDGE) * rem, height: line, backgroundColor: colors.black }} />
            )}
            {isNewYear ? (
              pill(year, false)
            ) : (
              <View
                style={{
                  position: 'absolute',
                  left: -dot / 2,
                  top: -dot / 2,
                  width: dot,
                  height: dot,
                  borderRadius: dot,
                  borderWidth: line,
                  borderColor: colors.black,
                  backgroundColor: entry.accent,
                }}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}
