import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Trans, useTranslation } from 'react-i18next';

import { CraneLift } from '@/components/illustrations/CraneLift';
import { BrickDoodle, Sparkle } from '@/components/illustrations/Doodles';
import { AppText } from '@/components/ui/AppText';
import { Highlight } from '@/components/ui/Highlight';
import { Section } from '@/components/ui/Section';
import { ShadowCard } from '@/components/ui/ShadowCard';
import { Sticker } from '@/components/ui/Sticker';
import { spacing } from '@/constants/theme';
import { PRIMARY_FACTS, SECONDARY_FACTS } from '@/data/skills';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import type { FactItem } from '@/types/content';

import { FactWindow } from '../components/FactWindow';

type AboutCardKey = 'about.introCard' | 'about.valuesCard' | 'about.skillsCard';

interface AboutCardProps {
  textKey: AboutCardKey;
  stickerLabel: string;
  stickerSide: 'left' | 'right';
}

function AboutCard({ textKey, stickerLabel, stickerSide }: AboutCardProps) {
  return (
    <View style={styles.cardWrapper}>
      <ShadowCard shadowOffset={6}>
        <AppText variant="bodyStrong" style={styles.cardText}>
          <Trans i18nKey={textKey} components={{ hl: <Highlight /> }} />
        </AppText>
      </ShadowCard>
      <Sticker
        label={stickerLabel}
        rotation={stickerSide === 'left' ? -8 : 7}
        style={stickerSide === 'left' ? styles.stickerLeft : styles.stickerRight}
      />
    </View>
  );
}

interface AboutBlockProps {
  title: string;
  cards: ReactNode;
  facts: readonly FactItem[];
  showCrane: boolean;
}

function AboutBlock({ title, cards, facts, showCrane }: AboutBlockProps) {
  const { isMobile, isDesktop } = useBreakpoint();

  return (
    <View style={[styles.block, isMobile && styles.blockMobile]}>
      <View style={isMobile ? styles.fullWidth : styles.textColumn}>
        <AppText variant="h2" accessibilityRole="header" style={isMobile && styles.titleMobile}>
          {title}
        </AppText>
        <View style={styles.cards}>{cards}</View>
      </View>

      {isDesktop && (
        <View style={styles.craneColumn}>{showCrane ? <CraneLift width={190} /> : <Sparkle size={56} />}</View>
      )}

      <View style={[styles.factsColumn, !isMobile && styles.factsColumnWide, isMobile && styles.fullWidth]}>
        {facts.map((fact, index) => (
          <FactWindow
            key={fact.id}
            fact={fact}
            style={!isMobile && index % 2 === 1 ? styles.factOffset : undefined}
          />
        ))}
      </View>
    </View>
  );
}

export function AboutSection() {
  const { t } = useTranslation();
  const { isMobile } = useBreakpoint();

  return (
    <Section id="about">
      {!isMobile && <BrickDoodle size={130} style={styles.brickTop} />}

      <AboutBlock
        title={t('about.title')}
        facts={PRIMARY_FACTS}
        showCrane
        cards={
          <>
            <AboutCard textKey="about.introCard" stickerLabel={t('about.introSticker')} stickerSide="left" />
            <AboutCard textKey="about.valuesCard" stickerLabel={t('about.valuesSticker')} stickerSide="right" />
          </>
        }
      />

      <View style={styles.blockSpacer} />

      <AboutBlock
        title={t('about.secondTitle')}
        facts={SECONDARY_FACTS}
        showCrane={false}
        cards={<AboutCard textKey="about.skillsCard" stickerLabel={t('about.skillsSticker')} stickerSide="right" />}
      />

      {!isMobile && <BrickDoodle size={110} style={styles.brickBottom} />}
    </Section>
  );
}

const styles = StyleSheet.create({
  block: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xl,
  },
  blockMobile: {
    flexDirection: 'column',
    gap: spacing.xl + spacing.md,
  },
  blockSpacer: {
    height: spacing.section,
  },
  textColumn: {
    flex: 1,
    maxWidth: 430,
  },
  fullWidth: {
    width: '100%',
  },
  titleMobile: {
    fontSize: 32,
    lineHeight: 38,
  },
  cards: {
    gap: spacing.xl + spacing.md,
    marginTop: spacing.xl + spacing.lg,
  },
  cardWrapper: {
    maxWidth: 380,
  },
  cardText: {
    textAlign: 'center',
  },
  stickerLeft: {
    position: 'absolute',
    top: -26,
    left: -14,
  },
  stickerRight: {
    position: 'absolute',
    bottom: -22,
    right: -10,
  },
  craneColumn: {
    width: 190,
    alignItems: 'center',
    paddingTop: spacing.lg,
  },
  factsColumn: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  factsColumnWide: {
    flex: 1,
  },
  factOffset: {
    marginTop: spacing.xxl,
  },
  brickTop: {
    position: 'absolute',
    top: -40,
    right: 0,
  },
  brickBottom: {
    position: 'absolute',
    bottom: -30,
    left: 0,
  },
});
