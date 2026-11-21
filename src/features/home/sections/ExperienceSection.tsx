import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Sparkle } from '@/components/illustrations/Doodles';
import { Mascot } from '@/components/illustrations/Mascot';
import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { Section } from '@/components/ui/Section';
import { ShadowCard } from '@/components/ui/ShadowCard';
import { WindowFrame } from '@/components/ui/WindowFrame';
import { fonts, spacing } from '@/constants/theme';
import { EXPERIENCE_ITEMS } from '@/data/experience';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import type { ExperienceItem } from '@/types/content';
import { formatDateRange } from '@/utils/date';

interface ExperienceCardProps {
  item: ExperienceItem;
  sparkleSide: 'left' | 'right';
}

function ExperienceCard({ item, sparkleSide }: ExperienceCardProps) {
  const { t, i18n } = useTranslation();
  const { isMobile } = useBreakpoint();

  return (
    <View>
      <ShadowCard shadowColor={item.accentColor} shadowOffset={isMobile ? 6 : 10}>
        <WindowFrame style={styles.window}>
          <Mascot size={150} color={item.mascotColor} mood={item.mascotMood} isWaving />
        </WindowFrame>

        <AppText variant="h3" style={styles.company}>
          {t(`experience.items.${item.id}.company`)}
        </AppText>
        <AppText variant="bodyStrong">{t(`experience.items.${item.id}.role`)}</AppText>
        <AppText variant="caption" style={styles.meta}>
          {formatDateRange(item.startDate, item.endDate, i18n.language)} · {t(`experience.items.${item.id}.location`)}
        </AppText>
        <AppText style={styles.description}>{t(`experience.items.${item.id}.description`)}</AppText>

        <View style={styles.chips} accessibilityLabel={t('experience.technologiesLabel')}>
          {item.technologies.map((technology) => (
            <Chip key={technology} label={technology} />
          ))}
        </View>
      </ShadowCard>

      {!isMobile && (
        <Sparkle size={44} style={sparkleSide === 'left' ? styles.sparkleLeft : styles.sparkleRight} />
      )}
    </View>
  );
}

export function ExperienceSection() {
  const { t } = useTranslation();
  const { isMobile } = useBreakpoint();

  const title = (
    <AppText variant="h2" accessibilityRole="header" style={isMobile && styles.titleMobile}>
      {t('experience.title')}
    </AppText>
  );

  if (isMobile) {
    return (
      <Section id="experience">
        {title}
        <View style={styles.mobileList}>
          {EXPERIENCE_ITEMS.map((item) => (
            <ExperienceCard key={item.id} item={item} sparkleSide="left" />
          ))}
        </View>
      </Section>
    );
  }

  // Desktop: two staggered columns, like cards pinned to a wall.
  const leftColumnItems = EXPERIENCE_ITEMS.filter((_, index) => index % 2 === 0);
  const rightColumnItems = EXPERIENCE_ITEMS.filter((_, index) => index % 2 === 1);

  return (
    <Section id="experience">
      <View style={styles.columns}>
        <View style={styles.column}>
          {title}
          {leftColumnItems.map((item) => (
            <ExperienceCard key={item.id} item={item} sparkleSide="left" />
          ))}
        </View>
        <View style={[styles.column, styles.columnOffset]}>
          {rightColumnItems.map((item) => (
            <ExperienceCard key={item.id} item={item} sparkleSide="right" />
          ))}
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  titleMobile: {
    fontSize: 32,
    lineHeight: 38,
  },
  mobileList: {
    gap: spacing.xl,
    marginTop: spacing.xl,
  },
  columns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xxl,
  },
  column: {
    flex: 1,
    maxWidth: 440,
    gap: spacing.xxl,
  },
  columnOffset: {
    marginTop: 200,
  },
  window: {
    marginHorizontal: spacing.sm,
    marginBottom: spacing.lg,
  },
  company: {
    marginBottom: spacing.xs,
  },
  meta: {
    marginTop: spacing.xs,
    fontFamily: fonts.medium,
  },
  description: {
    marginTop: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  sparkleLeft: {
    position: 'absolute',
    top: 40,
    left: -30,
  },
  sparkleRight: {
    position: 'absolute',
    bottom: 60,
    right: -28,
  },
});
