import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useBreakpoint } from '@/hooks/useBreakpoint';
import { UNSELECTABLE } from '@/utils/layout';

import { Skeleton } from './Skeleton';

/**
 * "More is on its way": the outline of a section (a heading, a line of text
 * and a row of cards) as skeleton boxes, shown under the page while later
 * sections are still being built.
 */
export function SectionLoader() {
  const { t } = useTranslation();
  const { rem, isMobile } = useBreakpoint();
  const cards = isMobile ? 1 : 3;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={t('common.loading')}
      style={[{ alignItems: 'center', gap: 1.2 * rem, paddingVertical: 5 * rem, paddingHorizontal: 1.22 * rem }, UNSELECTABLE]}
    >
      <Skeleton style={{ width: (isMobile ? 14 : 24) * rem, height: 3 * rem }} />
      <Skeleton style={{ width: (isMobile ? 19 : 34) * rem, height: 1.1 * rem }} radius={0.4} />
      <View style={{ flexDirection: 'row', gap: 1.5 * rem, marginTop: 1.8 * rem }}>
        {Array.from({ length: cards }, (_, index) => (
          <Skeleton key={index} style={{ width: (isMobile ? 19 : 20) * rem, height: 15 * rem }} radius={1.2} />
        ))}
      </View>
    </View>
  );
}
