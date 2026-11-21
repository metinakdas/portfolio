import { colors } from '@/constants/theme';
import type { CertificateItem } from '@/types/content';

export const CERTIFICATE_ITEMS: readonly CertificateItem[] = [
  {
    id: 'webSecurity',
    issuer: 'Cyrops',
    issuedAt: '2022-02-01T00:00:00Z',
    mascotColor: colors.blue,
  },
  {
    id: 'penetrationTesting',
    issuer: 'BgTek Cyber Security',
    issuedAt: '2022-03-01T00:00:00Z',
    mascotColor: colors.orange,
  },
  {
    id: 'whiteHat',
    issuer: 'Cyrops',
    issuedAt: '2022-11-01T00:00:00Z',
    mascotColor: colors.lime,
  },
];
