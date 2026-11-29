import { View } from 'react-native';
import { Trans, useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { Decor } from '@/components/ui/Decor';
import { Highlight } from '@/components/ui/Highlight';
import { RevealText } from '@/components/ui/RevealText';
import { ABOUT_TITLE_DECORATIONS } from '@/data/headingDecorations';
import { Section } from '@/components/ui/Section';
import { Sticker } from '@/components/ui/Sticker';
import { colors } from '@/constants/theme';
import { INTRO_WALL } from '@/data/wall';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { placeAt } from '@/utils/layout';

import { StoryCard } from '../components/StoryCard';
import { WallCarousel } from '../components/WallCarousel';
import { WallPortrait } from '../components/wall/WallPortrait';

const highlight = { hl: <Highlight /> };

/** First about block: who I am, with my wall of frames. */
export function AboutIntroSection() {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();

  if (isMobile) {
    // No lift on phones: the section starts with its heading.
    return (
      <Section id="about" height={61.15}>
        <View style={placeAt(rem, { x: -10.72, y: 4, w: 21.44 })}>
          <RevealText text={t('about.title')} variant="h2" decorations={ABOUT_TITLE_DECORATIONS} style={{ textAlign: 'center' }} />
        </View>
        <Decor source={images.decor.bricksSmall} x={9.88} y={5.78} w={2.13} h={1.52} />

        <StoryCard x={-8.69} y={14.48} w={17.38}>
          <Trans i18nKey="about.introCard" components={highlight} />
        </StoryCard>
        <Sticker text={t('stickers.hello')} accent={colors.orange} tilt={-12} sparkles="left" x={-10.71} y={11.51} w={8.5} wiggle="once" />

        <StoryCard x={-8.69} y={24.65} w={17.38}>
          <Trans i18nKey="about.valuesCard" components={highlight} />
        </StoryCard>
        <Sticker text={t('stickers.promise')} accent={colors.cardBlue} tilt={-8} shadow="right" sparkles="left" x={1.2} y={30.91} w={9} wiggle="once" />
        <Decor source={images.decor.dotMark} x={-10.72} y={23.86} w={0.63} h={1.18} />
        <Decor source={images.decor.bricksLarge} x={-10.51} y={31.81} w={4.69} h={3.68} />

        <WallCarousel frames={INTRO_WALL} x={-11} y={38.03} accessibilityLabel={t('nav.about')} />
      </Section>
    );
  }

  return (
    <Section id="about" height={64} style={{ zIndex: 6 }} pointerEvents="box-none">
      <Decor source={images.decor.linesLeft} x={-52.49} y={6.13} w={11.44} h={2.37} />
      <Decor source={images.decor.bricksA} x={-11.05} y={0} w={7.87} h={5.62} />
      <Decor source={images.decor.bricksB} x={31.5} y={20.4} w={10.31} h={5.62} />
      <Decor source={images.decor.bricksC} x={-39.09} y={49.59} w={14.25} h={4.81} />
      <Decor source={images.decor.squiggle} x={37.29} y={58.09} w={3.5} h={4.62} />
      <Decor source={images.decor.squiggle} x={-29.74} y={31.21} w={3.5} h={4.62} />
      <Decor source={images.decor.dotMark} x={-38.24} y={36.06} w={1.94} h={3.62} />
      <Decor source={images.decor.bricksLarge} x={22.7} y={45.13} w={15.12} h={11.87} />

      <View style={placeAt(rem, { x: -37.29, y: 5.38, w: 26.25 })}>
        <RevealText text={t('about.title')} variant="h2" decorations={ABOUT_TITLE_DECORATIONS} />
      </View>

      <StoryCard x={-34.66} y={20.16} w={19}>
        <Trans i18nKey="about.introCard" components={highlight} />
      </StoryCard>
      <Sticker text={t('stickers.hello')} accent={colors.orange} tilt={-12} sparkles="left" x={-39.88} y={16.6} w={11.25} wiggle="once" />

      <StoryCard x={-34.66} y={33.39} w={19}>
        <Trans i18nKey="about.valuesCard" components={highlight} />
      </StoryCard>
      <Sticker text={t('stickers.promise')} accent={colors.cardBlue} tilt={-8} shadow="right" sparkles="left" x={-22.6} y={41} w={12} wiggle="once" />

      {INTRO_WALL.map((frame) => (
        <WallPortrait key={frame.id} frame={frame} />
      ))}
    </Section>
  );
}
