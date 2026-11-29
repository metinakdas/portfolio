import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Monogram } from '@/components/ui/Monogram';
import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { placeAt } from '@/utils/layout';

interface StoryCardProps {
  x: number;
  y: number;
  /** Card width in rem (desktop 19, mobile 17.38). */
  w: number;
  children: ReactNode;
}

/** White card with a hard shadow and a code badge on its top edge. */
export function StoryCard({ x, y, w, children }: StoryCardProps) {
  const { rem, isMobile } = useBreakpoint();
  const badgeSize = (isMobile ? 2 : 3) * rem;

  return (
    <View
      style={[
        placeAt(rem, { x, y, w }),
        {
          backgroundColor: colors.white,
          borderWidth: 3,
          borderColor: colors.black,
          borderRadius: 1.13 * rem,
          boxShadow: `4px 4px 0px 0px ${colors.black}`,
          paddingTop: (isMobile ? 1.5 : 2.81) * rem,
          paddingHorizontal: (isMobile ? 0.75 : 1.5) * rem,
          paddingBottom: (isMobile ? 1 : 1.5) * rem,
        },
      ]}
    >
      <View style={{ position: 'absolute', top: -(isMobile ? 0.77 : 1.56) * rem, alignSelf: 'center' }}>
        <Monogram size={badgeSize} label="</>" background={colors.white} color={colors.black} borderWidth={isMobile ? 2.5 : 3} />
      </View>
      <AppText variant="body" style={{ textAlign: 'center' }}>
        {children}
      </AppText>
    </View>
  );
}
