import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { images } from '@/assets/images';
import { AppText } from '@/components/ui/AppText';
import { IntroFade } from '@/components/ui/IntroFade';
import { PillButton } from '@/components/ui/PillButton';
import { RevealText } from '@/components/ui/RevealText';
import { SoonSticker } from '@/components/ui/Sticker';
import { HERO_LINE1_DECORATIONS, HERO_LINE2_DECORATIONS } from '@/data/headingDecorations';
import { Section } from '@/components/ui/Section';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { usePopup } from '@/providers/PopupProvider';
import { placeAt } from '@/utils/layout';

import { Cloud } from '../components/Cloud';
import { HeroVideo } from '../components/HeroVideo';

const CLOUDS = [
  { source: images.hero.cloud1, x: -49.44, y: 24.2, w: 21.69, h: 5.78 },
  { source: images.hero.cloud2, x: -37.73, y: 35.44, w: 24.63, h: 7.48 },
  { source: images.hero.cloud3, x: -51.84, y: 56.89, w: 15.63, h: 4.77 },
  { source: images.hero.cloud4, x: 28.52, y: 24.2, w: 22.38, h: 4.28 },
  { source: images.hero.cloud5, x: 32.42, y: 38.81, w: 9.31, h: 2.44 },
  { source: images.hero.cloud6, x: 36.04, y: 53.7, w: 14.69, h: 3.09 },
  { source: images.hero.cloud7, x: -1.18, y: 40.78, w: 23.19, h: 6.91 },
];

/** Index of the big top-left cloud in CLOUDS; a server sits inside it. */
const SERVER_CLOUD = 1;
/** Server and its "deploy" arrow, in rem from that cloud's top-left corner. */
const CLOUD_SERVER = { left: 13.87, top: 1.65, width: 4.77, height: 4.2 } as const;
const CLOUD_DEPLOY = { left: 14.6, top: 7, width: 3.67, height: 2.2 } as const;

/** Positions in rem: [desktop, mobile]. */
/**
 * Load timeline of the hero (ms after mount): clouds in random order. The
 * menu, the description and the buttons are there from the first frame (a
 * visitor must never wait to read or press them), as is the rooftop scene. The two title lines
 * run their own letter reveal from 500ms; their doodles and faces are
 * attached to words (see HERO_LINE*_DECORATIONS).
 */
const INTRO = {
  clouds: 1000,
  description: 1100,
  primaryButton: 1300,
  secondaryButton: 1400,
  stagger: 100,
} as const;

/** Clouds appear one by one in a random order. */
const shuffledCloudDelays = (count: number) => Array.from({ length: count }, (_, index) => INTRO.clouds + index * INTRO.stagger).sort(() => Math.random() - 0.5);

/** The rooftop scene picture's width / height (hero-scene.mp4, scene-poster.webp). */
const SCENE_RATIO = 1800 / 823;
/**
 * Phones: the scene is a little wider than the screen (zoom), so the characters are not too
 * small; only the far edges (a raised hand, the railing's ends) are cut off. Below the buttons
 * (they end at about 23.45rem in both languages), at most maxWidth rem wide.
 */
const PHONE_SCENE = { top: 23.8, zoom: 1.5, maxWidth: 40, bottomGap: 1.5 } as const;

const LAYOUT = {
  height: [85.27, 56],
  titleTop: [9, 7],
  /** Gaps (rem) between the stacked hero blocks. */
  displayGap: [-2.63, 0],
  descriptionGap: [0.69, 0.75],
  descriptionWidth: [31, 21.44],
  actionsGap: [2.5, 1.5],
  video: [
    { x: -48.53, y: 39.27, w: 97.06, h: 44 },
    // Phones: replaced by phoneScene() below, sized from the screen width.
    { x: -20, y: PHONE_SCENE.top, w: 40, h: 40 / SCENE_RATIO },
  ],
} as const;

/** Phone scene box (rem) and the hero height that ends just below it. */
const phoneScene = (screenWidthRem: number) => {
  const w = Math.min(screenWidthRem * PHONE_SCENE.zoom, PHONE_SCENE.maxWidth);
  const h = w / SCENE_RATIO;
  return { box: { x: -w / 2, y: PHONE_SCENE.top, w, h }, height: PHONE_SCENE.top + h + PHONE_SCENE.bottomGap };
};

export function HeroSection() {
  const { t } = useTranslation();
  const { rem, isMobile, width } = useBreakpoint();
  const { openPopup } = usePopup();
  const i = isMobile ? 1 : 0;
  const [cloudDelays] = useState(() => shuffledCloudDelays(CLOUDS.length));
  const phone = phoneScene(width / rem);

  return (
    <Section height={isMobile ? phone.height : LAYOUT.height[i]} style={{ overflow: 'hidden' }}>
      {/* No fade-in: the scene is the largest thing on the first screen, so it shows as soon as it can. */}
      <View style={placeAt(rem, isMobile ? phone.box : LAYOUT.video[i])}>
        <HeroVideo style={{ width: '100%', height: '100%' }} />
      </View>

      {!isMobile &&
        CLOUDS.map((cloud, index) => (
          <Cloud key={index} {...cloud} introDelay={cloudDelays[index] ?? INTRO.clouds}>
            {index === SERVER_CLOUD && (
              <>
                <Image
                  accessibilityLabel=""
                  source={images.hero.cloudServer}
                  contentFit="contain"
                  style={{
                    position: 'absolute',
                    left: CLOUD_SERVER.left * rem,
                    top: CLOUD_SERVER.top * rem,
                    width: CLOUD_SERVER.width * rem,
                    height: CLOUD_SERVER.height * rem,
                  }}
                />
                <Image
                  accessibilityLabel=""
                  source={images.hero.cloudDeploy}
                  contentFit="contain"
                  style={{
                    position: 'absolute',
                    left: CLOUD_DEPLOY.left * rem,
                    top: CLOUD_DEPLOY.top * rem,
                    width: CLOUD_DEPLOY.width * rem,
                    height: CLOUD_DEPLOY.height * rem,
                  }}
                />
              </>
            )}
          </Cloud>
        ))}

      {/*
        Title, description and buttons flow in one column so any language
        stacks naturally; the gaps are tuned for the English title.
      */}
      <View style={{ position: 'absolute', top: LAYOUT.titleTop[i] * rem, left: 0, right: 0, alignItems: 'center' }}>
        <RevealText
          text={t('hero.titleLine1')}
          variant="h1"
          mode="intro"
          decorations={HERO_LINE1_DECORATIONS}
          // The name on the next line is the page's h1; this line is its lead-in.
          accessibilityRole="none"
          style={[{ textAlign: 'center' }, isMobile && { width: 21.44 * rem, lineHeight: 2.5 * rem }]}
        />
        <View style={{ marginTop: LAYOUT.displayGap[i] * rem }}>
          <RevealText text={t('hero.titleLine2')} variant="display" mode="intro" decorations={HERO_LINE2_DECORATIONS} style={{ textAlign: 'center' }} />
        </View>

        <IntroFade instant delay={INTRO.description} rise={20} style={{ marginTop: LAYOUT.descriptionGap[i] * rem }}>
          <AppText variant="bodyMedium" style={{ width: LAYOUT.descriptionWidth[i] * rem, textAlign: 'center' }}>
            {t('hero.description')}
          </AppText>
        </IntroFade>

        <View style={{ marginTop: LAYOUT.actionsGap[i] * rem, flexDirection: 'row', gap: (isMobile ? 0.96 : 0.79) * rem, zIndex: 2 }}>
          <IntroFade instant delay={INTRO.primaryButton}>
            <PillButton label={t('hero.primaryAction')} variant="dark" onPress={() => openPopup('order')} />
            {!isMobile && (
              <>
                <Image
                  accessibilityLabel=""
                  source={images.hero.orderHand}
                  contentFit="contain"
                  style={{ position: 'absolute', left: -1.86 * rem, top: -0.27 * rem, width: 2.48 * rem, height: 3.47 * rem, pointerEvents: 'none' }}
                />
                <Image
                  accessibilityLabel=""
                  source={images.hero.orderEyes}
                  contentFit="contain"
                  style={{ position: 'absolute', left: -0.01 * rem, top: -0.96 * rem, width: 2.31 * rem, height: 1.54 * rem, pointerEvents: 'none' }}
                />
              </>
            )}
          </IntroFade>
          <IntroFade instant delay={INTRO.secondaryButton}>
            <PillButton label={t('hero.secondaryAction')} variant="light" onPress={() => openPopup('soon')} />
            {/* The "soon" sticker hangs off the blog button (right corner on desktop, left on mobile). */}
            <SoonSticker
              text={t('common.soon')}
              width={isMobile ? 4.6 : 6.6}
              style={[{ zIndex: 3 }, isMobile ? { left: -0.9 * rem, top: -1.7 * rem } : { right: -3.2 * rem, top: -2.3 * rem }]}
            />
          </IntroFade>
        </View>
      </View>
    </Section>
  );
}
