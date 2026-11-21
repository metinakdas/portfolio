import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Section } from '@/components/ui/Section';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { EDUCATION_ITEMS } from '@/data/education';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import type { EducationItem } from '@/types/content';
import { formatDateRange, formatYearRange } from '@/utils/date';

function CheckBullet() {
  return (
    <View style={styles.bullet}>
      <AppText style={styles.bulletGlyph}>✓</AppText>
    </View>
  );
}

function EducationCard({ item }: { item: EducationItem }) {
  const { t, i18n } = useTranslation();
  const details = t(`education.items.${item.id}.details`, { returnObjects: true }) as string[];

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <AppText style={styles.cardTitle}>{t(`education.items.${item.id}.title`)}</AppText>
        <AppText style={styles.years}>{formatYearRange(item.startDate, item.endDate)}</AppText>
      </View>
      <AppText style={styles.subtitle}>{t(`education.items.${item.id}.subtitle`)}</AppText>

      <View style={styles.details}>
        <AppText style={styles.detailsLabel}>{t('education.detailsLabel')}:</AppText>
        {details.map((detail) => (
          <View key={detail} style={styles.detailRow}>
            <CheckBullet />
            <AppText style={styles.detailText}>{detail}</AppText>
          </View>
        ))}
      </View>

      <View style={[styles.dateBar, item.isFeatured && styles.dateBarFeatured]}>
        <AppText style={[styles.dateBarLabel, item.isFeatured && styles.dateBarLabelFeatured]}>
          {formatDateRange(item.startDate, item.endDate, i18n.language)}
        </AppText>
      </View>
    </View>
  );
}

export function EducationSection() {
  const { t } = useTranslation();
  const { isMobile, isDesktop } = useBreakpoint();

  return (
    <Section id="education">
      <AppText variant="h2" accessibilityRole="header" style={[styles.title, isMobile && styles.titleMobile]}>
        {t('education.title')}
      </AppText>
      <View style={[styles.cards, !isDesktop && styles.cardsStacked]}>
        {EDUCATION_ITEMS.map((item) => (
          <EducationCard key={item.id} item={item} />
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  title: {
    textAlign: 'center',
    marginBottom: spacing.xl + spacing.md,
  },
  titleMobile: {
    fontSize: 32,
    lineHeight: 38,
  },
  cards: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.lg,
  },
  cardsStacked: {
    flexDirection: 'column',
  },
  card: {
    flex: 1,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radius.lg,
    backgroundColor: colors.paper,
    boxShadow: `4px 5px 0px 0px ${colors.ink}`,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitle: {
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 30,
    color: colors.ink,
  },
  years: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 30,
    color: colors.ink,
  },
  subtitle: {
    minHeight: 44,
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 21,
  },
  details: {
    flex: 1,
    gap: spacing.sm + 2,
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.ink,
    borderRadius: radius.md,
  },
  detailsLabel: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  detailText: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 19,
  },
  bullet: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    backgroundColor: colors.ink,
  },
  bulletGlyph: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 14,
    color: colors.paper,
  },
  dateBar: {
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: 13,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.ink,
  },
  dateBarFeatured: {
    backgroundColor: colors.lime,
  },
  dateBarLabel: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 19,
    color: colors.paper,
    textAlign: 'center',
  },
  dateBarLabelFeatured: {
    color: colors.ink,
  },
});
