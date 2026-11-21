import { StyleSheet, View } from 'react-native';
import { Trans, useTranslation } from 'react-i18next';

import { BrickDoodle } from '@/components/illustrations/Doodles';
import { Mascot } from '@/components/illustrations/Mascot';
import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { Highlight } from '@/components/ui/Highlight';
import { Section } from '@/components/ui/Section';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { CERTIFICATE_ITEMS } from '@/data/certificates';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import type { CertificateItem } from '@/types/content';
import { formatMonthYear } from '@/utils/date';

import { TechOrbit } from '../components/TechOrbit';

const MAX_ORBIT_SIZE = 560;
const ORBIT_HORIZONTAL_MARGIN = 120;

function CertificateCard({ certificate }: { certificate: CertificateItem }) {
  const { t, i18n } = useTranslation();

  return (
    <View style={styles.certificateCard}>
      <View style={styles.certificateHeader}>
        <View style={styles.avatar}>
          <Mascot size={34} color={certificate.mascotColor} />
        </View>
        <View style={styles.certificateHeaderText}>
          <AppText style={styles.issuer}>{certificate.issuer}</AppText>
          <AppText variant="caption">{formatMonthYear(certificate.issuedAt, i18n.language)}</AppText>
        </View>
      </View>
      <AppText variant="bodyStrong" style={styles.certificateName}>
        {t(`skills.certificates.${certificate.id}`)}
      </AppText>
      <View style={styles.certificateFooter}>
        <Chip label={t('skills.certificateTag')} color={colors.lime} />
      </View>
    </View>
  );
}

export function SkillsSection() {
  const { t } = useTranslation();
  const { width, isMobile } = useBreakpoint();

  const orbitSize = Math.min(MAX_ORBIT_SIZE, width - ORBIT_HORIZONTAL_MARGIN);

  return (
    <Section id="skills" contentStyle={styles.content}>
      {!isMobile && <BrickDoodle size={120} style={styles.brickLeft} />}
      {!isMobile && <BrickDoodle size={120} style={styles.brickRight} />}

      <AppText variant="h2" accessibilityRole="header" style={[styles.centered, isMobile && styles.titleMobile]}>
        {t('skills.title')}
      </AppText>
      <AppText variant="bodyStrong" style={[styles.centered, styles.description]}>
        <Trans i18nKey="skills.description" components={{ hl: <Highlight /> }} />
      </AppText>

      <View style={styles.orbit}>
        <TechOrbit size={orbitSize} />
      </View>

      <AppText variant="h3" accessibilityRole="header" style={[styles.centered, styles.certificatesTitle]}>
        {t('skills.certificatesTitle')}
      </AppText>
      <View style={[styles.certificates, isMobile && styles.certificatesMobile]}>
        {CERTIFICATE_ITEMS.map((certificate) => (
          <CertificateCard key={certificate.id} certificate={certificate} />
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  titleMobile: {
    fontSize: 32,
    lineHeight: 38,
  },
  description: {
    maxWidth: 620,
    marginTop: spacing.lg,
  },
  orbit: {
    marginTop: spacing.xxl,
    marginBottom: spacing.xxl,
  },
  certificatesTitle: {
    marginBottom: spacing.lg,
  },
  certificates: {
    width: '100%',
    flexDirection: 'row',
    gap: spacing.lg,
  },
  certificatesMobile: {
    flexDirection: 'column',
  },
  certificateCard: {
    flex: 1,
    padding: spacing.md + 4,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: radius.md,
    backgroundColor: colors.paper,
    boxShadow: `3px 4px 0px 0px ${colors.ink}`,
  },
  certificateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  certificateHeaderText: {
    flex: 1,
  },
  avatar: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: colors.sky,
  },
  issuer: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 20,
  },
  certificateName: {
    marginTop: spacing.md,
  },
  certificateFooter: {
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  brickLeft: {
    position: 'absolute',
    top: 10,
    left: 0,
  },
  brickRight: {
    position: 'absolute',
    top: 120,
    right: 0,
  },
});
