import { View } from 'react-native';
import { Trans, useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { LottieAnimation } from '@/components/animations/LottieAnimation';
import { AppText } from '@/components/ui/AppText';
import { Decor } from '@/components/ui/Decor';
import { Highlight } from '@/components/ui/Highlight';
import { RevealText } from '@/components/ui/RevealText';
import { SKILLS_TITLE_DECORATIONS } from '@/data/headingDecorations';
import { Section } from '@/components/ui/Section';
import { LOTTIE } from '@/constants/animations';
import { SKILL_PINS } from '@/data/skillPins';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { placeAt } from '@/utils/layout';

import { ChatPin } from '../components/ChatPin';
import { TechShelf } from './TechWallSection';

/** The tools shelf under the scene (desktop, rem). */
const SHELF = { x: -37, y: 62, w: 74 } as const;

/** "My Bug Busters" — tech stack, with a meditating developer and joke-telling pins. */
export function SkillsSection() {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();

  if (isMobile) {
    return (
      <Section id="skills" height={26.08}>
        <Decor source={images.decor.bricksSmall} x={10.4} y={1.38} w={2.13} h={1.52} />
        <Decor source={images.decor.bricksB} x={-11.19} y={8.08} w={3} h={1.64} />
        <Decor source={images.decor.bricksLarge} x={7.84} y={9.69} w={4.69} h={3.68} />
        <Decor source={images.decor.dotMark} x={-11.19} y={15.26} w={0.63} h={1.18} />
        <Decor source={images.decor.bricksSmall} x={-11.19} y={18} w={2.13} h={1.52} />
        <Decor source={images.decor.bricksLarge} x={6.5} y={22} w={4.69} h={3.68} />

        <View style={placeAt(rem, { x: -10.72, y: 0, w: 21.44 })}>
          <RevealText text={t('skills.title')} variant="h2" decorations={SKILLS_TITLE_DECORATIONS} style={{ textAlign: 'center' }} />
        </View>
        <View style={placeAt(rem, { x: -10.72, y: 3.16, w: 21.44 })}>
          <AppText variant="body" style={{ textAlign: 'center', letterSpacing: 0 }}>
            {/* Phones have no pins, so no hint to click them. */}
            <Trans i18nKey="skills.descriptionMobile" components={{ hl: <Highlight /> }} />
          </AppText>
        </View>
        <LottieAnimation
          {...LOTTIE.yoga}
          fallback={images.skills.yoga}
          style={placeAt(rem, { x: -10.72, y: 10.08, w: 21.44, h: 13.28 })}
        />
      </Section>
    );
  }

  return (
    <Section id="skills" height={91}>
      <Decor source={images.decor.linesLeft} x={-52.49} y={6.13} w={11.44} h={2.37} />
      <Decor source={images.decor.bricksA} x={-27.2} y={7.77} w={7.87} h={5.62} />
      <Decor source={images.decor.bricksB} x={33.03} y={9.06} w={10.31} h={5.62} />
      <Decor source={images.decor.bricksLarge} x={11.22} y={36.02} w={15.12} h={11.87} />
      <Decor source={images.decor.squiggle} x={-29.74} y={31.62} w={3.5} h={4.62} />

      <View style={placeAt(rem, { x: -16.07, y: 5, w: 34.5 })}>
        <RevealText text={t('skills.title')} variant="h2" decorations={SKILLS_TITLE_DECORATIONS} style={{ textAlign: 'center' }} />
      </View>
      <View style={placeAt(rem, { x: -16.07, y: 9.24, w: 34.5 })}>
        <AppText variant="body" style={{ textAlign: 'center', letterSpacing: 0 }}>
          <Trans i18nKey="skills.description" components={{ hl: <Highlight /> }} />
        </AppText>
      </View>

      <LottieAnimation
        {...LOTTIE.yoga}
        fallback={images.skills.yoga}
        style={placeAt(rem, { x: -32.44, y: 20.42, w: 64.88, h: 39.6 })}
      />

      {/* Same section, no second heading: the shelf reads as the scene's legend. */}
      <View style={placeAt(rem, SHELF)}>
        <TechShelf tile={3.7} columnGap={1} rowGap={1} groupGap={2} />
      </View>

      {SKILL_PINS.map((pin) => (
        <ChatPin key={pin.quote} pin={pin} />
      ))}
    </Section>
  );
}
