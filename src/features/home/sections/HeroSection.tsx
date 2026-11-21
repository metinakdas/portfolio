import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Sparkle } from '@/components/illustrations/Doodles';
import { HeroScene } from '@/components/illustrations/HeroScene';
import { AppText } from '@/components/ui/AppText';
import { PillButton } from '@/components/ui/PillButton';
import { Section } from '@/components/ui/Section';
import { Sticker } from '@/components/ui/Sticker';
import { spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useScroll } from '@/providers/ScrollProvider';

const MAX_TITLE_FONT_SIZE = 92;
/** Title font size as a fraction of the viewport width, so the longest line stays on one row. */
const TITLE_WIDTH_RATIO = 0.074;

export function HeroSection() {
  const { t } = useTranslation();
  const { width, isMobile } = useBreakpoint();
  const { scrollToSection } = useScroll();

  const titleFontSize = Math.min(MAX_TITLE_FONT_SIZE, Math.round(width * TITLE_WIDTH_RATIO));
  const titleStyle = {
    fontSize: titleFontSize,
    lineHeight: Math.round(titleFontSize * 1.1),
    letterSpacing: -titleFontSize * 0.03,
  };

  return (
    <Section style={styles.section} contentStyle={styles.content}>
      <View style={styles.titleBlock}>
        <AppText variant="display" accessibilityRole="header" style={[styles.title, titleStyle]}>
          {t('hero.titleLine1')}
          {'\n'}
          {t('hero.titleLine2')}
        </AppText>
        {!isMobile && (
          <>
            <Sparkle size={44} style={styles.sparkleLeft} />
            <Sticker label={t('hero.sticker')} rotation={10} variant="light" style={styles.sticker} />
          </>
        )}
      </View>

      <AppText style={[styles.description, isMobile && styles.descriptionMobile]}>{t('hero.description')}</AppText>

      <View style={styles.actions}>
        <PillButton label={t('hero.primaryAction')} variant="solid" onPress={() => scrollToSection('contact')} />
        <PillButton label={t('hero.secondaryAction')} onPress={() => scrollToSection('experience')} />
      </View>

      <View style={styles.scene}>
        <HeroScene />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingBottom: 0,
  },
  content: {
    alignItems: 'center',
  },
  titleBlock: {
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
  },
  sparkleLeft: {
    position: 'absolute',
    top: -18,
    left: -40,
  },
  sticker: {
    position: 'absolute',
    top: -34,
    right: -96,
  },
  description: {
    maxWidth: 560,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  descriptionMobile: {
    fontSize: 15,
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.lg + 4,
  },
  scene: {
    width: '100%',
    marginTop: spacing.xl,
  },
});
