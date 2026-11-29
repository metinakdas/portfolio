import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { Decor } from '@/components/ui/Decor';
import { RevealText } from '@/components/ui/RevealText';
import { EXPERIENCE_TITLE_DECORATIONS } from '@/data/headingDecorations';
import { Section } from '@/components/ui/Section';
import { EXPERIENCE, EXPERIENCE_COLUMNS, MOBILE_EXPERIENCE_ORDER, type ExperienceId } from '@/data/experience';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { placeAt } from '@/utils/layout';

import { ExperienceCard } from '../components/ExperienceCard';
import { ExperienceTimeline } from '../components/ExperienceTimeline';

/** Top of each desktop card column, rem from the section top. */
const COLUMN_TOP = { left: 14.72, right: 3 } as const;

/** "Creativity to the max, bugs to the minimum" — career timeline as cards. */
export function ExperienceSection() {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  /** Top of every desktop card inside its column (px), measured for the timeline rail. */
  const [cardTops, setCardTops] = useState<Partial<Record<ExperienceId, number>>>({});

  const handleCardLayout = (id: ExperienceId) => (event: LayoutChangeEvent) => {
    const top = event.nativeEvent.layout.y;
    setCardTops((tops) => (tops[id] === top ? tops : { ...tops, [id]: top }));
  };

  if (isMobile) {
    return (
      <Section id="experience" style={{ paddingBottom: 4 * rem }}>
        <View style={{ alignItems: 'center' }}>
          <View style={{ width: 19 * rem }}>
            <RevealText text={t('experience.title')} variant="h2" decorations={EXPERIENCE_TITLE_DECORATIONS} style={{ textAlign: 'center' }} />
          </View>
        </View>

        <View style={{ alignItems: 'center', marginTop: 2 * rem, gap: 1.9 * rem, paddingRight: 0.75 * rem }}>
          {MOBILE_EXPERIENCE_ORDER.map((id) => (
            <ExperienceCard key={id} entry={EXPERIENCE[id]} />
          ))}
        </View>
      </Section>
    );
  }

  const [leftColumn, rightColumn] = EXPERIENCE_COLUMNS;

  return (
    // Above the sticky lift so its wide canvas never swallows the cards'
    // clicks (the card column sits at z-index 10); empty
    // areas let the pointer through to the lift.
    <Section id="experience" height={208} style={{ zIndex: 6 }} pointerEvents="box-none">
      <Decor source={images.decor.linesLeft} x={-52.49} y={6.13} w={11.44} h={2.37} />
      <Decor source={images.decor.linesLeft} x={-51.39} y={64.53} w={11.44} h={2.37} />
      <Decor source={images.decor.bricksA} x={-8.5} y={1.2} w={7.87} h={5.62} />
      <Decor source={images.decor.bricksC} x={-39.09} y={118.5} w={14.25} h={4.81} />
      <Decor source={images.decor.squiggle} x={37.29} y={137.53} w={3.5} h={4.62} />
      <Decor source={images.decor.squiggle} x={-29.74} y={76.61} w={3.5} h={4.62} />
      <Decor source={images.decor.dotMark} x={-38.24} y={86.32} w={1.94} h={3.62} />
      <Decor source={images.decor.bricksLarge} x={14.29} y={34.78} w={15.12} h={11.87} />
      <Decor source={images.decor.bricksLarge} x={24.6} y={125.32} w={15.12} h={11.87} />

      <View style={placeAt(rem, { x: -38.49, y: 3, w: 29 })}>
        <RevealText text={t('experience.title')} variant="h2" decorations={EXPERIENCE_TITLE_DECORATIONS} />
      </View>

      <ExperienceTimeline
        entries={MOBILE_EXPERIENCE_ORDER.flatMap((id) => {
          const top = cardTops[id];
          if (top === undefined) {
            return [];
          }
          const isLeft = leftColumn.includes(id);
          return [{ entry: EXPERIENCE[id], y: (isLeft ? COLUMN_TOP.left : COLUMN_TOP.right) * rem + top, isAdjacent: !isLeft }];
        })}
      />

      <View pointerEvents="box-none" style={[placeAt(rem, { x: -38.49, y: COLUMN_TOP.left, w: 24.75 }), { gap: 3 * rem }]}>
        {leftColumn.map((id) => (
          <View key={id} pointerEvents="box-none" onLayout={handleCardLayout(id)}>
            <ExperienceCard entry={EXPERIENCE[id]} />
          </View>
        ))}
      </View>
      <View pointerEvents="box-none" style={[placeAt(rem, { x: 15.49, y: COLUMN_TOP.right, w: 24.75 }), { gap: 3 * rem }]}>
        {rightColumn.map((id) => (
          <View key={id} pointerEvents="box-none" onLayout={handleCardLayout(id)}>
            <ExperienceCard entry={EXPERIENCE[id]} />
          </View>
        ))}
      </View>

      {/* Stickers that overlap the cards */}
      <Decor source={images.decor.sparklePair} x={-39.96} y={12.95} w={5.25} h={6.41} zIndex={2} />
      <Decor source={images.decor.sparkle} x={-16.8} y={80.13} w={4.25} h={4.87} zIndex={2} />
      <Decor source={images.decor.sparkle} x={-17.55} y={95.15} w={2.63} h={3.02} zIndex={2} />
      <Decor source={images.decor.sparklePair} x={35.94} y={35.62} w={5.25} h={6.42} zIndex={2} />
      <Decor source={images.decor.sparkle} x={37.62} y={56.32} w={2.63} h={3.02} zIndex={2} />
      <Decor source={images.decor.sparkle} x={13.79} y={41.37} w={3.88} h={4.45} zIndex={2} />
      <Decor source={images.decor.sparkle} x={13.79} y={98.52} w={3.88} h={4.45} zIndex={2} />
    </Section>
  );
}
