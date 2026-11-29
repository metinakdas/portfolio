import { View } from 'react-native';
import { Trans, useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { Decor } from '@/components/ui/Decor';
import { Highlight } from '@/components/ui/Highlight';
import { RevealText, stripTags } from '@/components/ui/RevealText';
import { WORK_TITLE_DECORATIONS } from '@/data/headingDecorations';
import { Section } from '@/components/ui/Section';
import { Sticker } from '@/components/ui/Sticker';
import { colors } from '@/constants/theme';
import { WORK_WALL } from '@/data/wall';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { placeAt } from '@/utils/layout';

import { StoryCard } from '../components/StoryCard';
import { WallCarousel } from '../components/WallCarousel';
import { WallPortrait } from '../components/wall/WallPortrait';

const highlight = { hl: <Highlight /> };

/** Second about block: how I work, with more frames. */
export function AboutWorkSection() {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();

  if (isMobile) {
    return (
      <Section height={55.66}>
        <Decor source={images.decor.bricksSmall} x={10.19} y={7.5} w={2.13} h={1.52} />
        <Decor source={images.decor.bricksSmall} x={-9.68} y={15.31} w={2.13} h={1.52} />
        <Decor source={images.decor.bricksLarge} x={5.87} y={18.52} w={4.69} h={3.68} />
        <Decor source={images.decor.bricksLarge} x={-10.78} y={36.48} w={4.69} h={3.68} />
        <Decor source={images.decor.dotMark} x={-11} y={35.99} w={0.63} h={1.18} />
        <Decor source={images.decor.bricksSmall} x={8.43} y={39.52} w={2.13} h={1.52} />

        <View style={placeAt(rem, { x: -8.47, y: 4.75, w: 16.94 })}>
          <RevealText text={t('about.secondTitle')} variant="h2" decorations={WORK_TITLE_DECORATIONS} style={{ textAlign: 'center' }} />
        </View>

        <StoryCard x={-8.69} y={14.04} w={17.38}>
          <Trans i18nKey="about.workCard" components={highlight} />
        </StoryCard>
        <Sticker text={t('stickers.coffee')} accent={colors.cardBlue} tilt={-6} shadow="right" sparkles="both" x={1.2} y={20.2} w={9} wiggle="once" />

        <WallCarousel frames={WORK_WALL} x={-11} y={27.53} accessibilityLabel={stripTags(t('about.secondTitle'))} />
      </Section>
    );
  }

  return (
    <Section height={64} style={{ zIndex: 6 }} pointerEvents="box-none">
      <Decor source={images.decor.bricksA} x={-45.89} y={10.88} w={7.87} h={5.62} />
      <Decor source={images.decor.bricksB} x={33.03} y={8.96} w={10.31} h={5.62} />
      <Decor source={images.decor.bricksC} x={-39.09} y={49.59} w={14.25} h={4.81} />
      <Decor source={images.decor.squiggle} x={37.29} y={58.09} w={3.5} h={4.62} />
      <Decor source={images.decor.squiggle} x={-29.74} y={31.21} w={3.5} h={4.62} />
      <Decor source={images.decor.dotMark} x={-38.24} y={36.06} w={1.94} h={3.62} />
      <Decor source={images.decor.bricksLarge} x={14.56} y={37.53} w={15.12} h={11.87} />

      <View style={placeAt(rem, { x: -37.49, y: 3.88, w: 26.67 })}>
        <RevealText text={t('about.secondTitle')} variant="h2" decorations={WORK_TITLE_DECORATIONS} />
      </View>

      <StoryCard x={-37.49} y={15.6} w={19}>
        <Trans i18nKey="about.workCard" components={highlight} />
      </StoryCard>
      <Sticker text={t('stickers.coffee')} accent={colors.cardBlue} tilt={-6} shadow="right" sparkles="both" x={-25.4} y={23.2} w={12} wiggle="once" />

      {WORK_WALL.map((frame) => (
        <WallPortrait key={frame.id} frame={frame} />
      ))}
    </Section>
  );
}
