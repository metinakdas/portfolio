import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Trans, useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Highlight } from '@/components/ui/Highlight';
import { colors, fonts } from '@/constants/theme';
import type { WallFrame } from '@/data/wall';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { UNSELECTABLE } from '@/utils/layout';

/** Name tag of a frame: white pill with a coloured offset shadow. */
export function WallLabel({ frame, style }: { frame: WallFrame; style?: StyleProp<ViewStyle> }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();
  const radius = 2 * rem;

  return (
    <View style={[{ pointerEvents: 'none' }, UNSELECTABLE, style]}>
      <View
        style={{
          position: 'absolute',
          left: 0.45 * rem,
          right: -0.45 * rem,
          top: 0.4 * rem,
          bottom: -0.4 * rem,
          borderRadius: radius,
          borderWidth: 2,
          borderColor: colors.black,
          backgroundColor: frame.accent,
        }}
      />
      <View
        style={{
          borderRadius: radius,
          borderWidth: 2,
          borderColor: colors.black,
          backgroundColor: colors.white,
          paddingVertical: 0.45 * rem,
          paddingHorizontal: 0.9 * rem,
          alignItems: 'center',
        }}
      >
        <AppText style={{ fontFamily: fonts.bold, fontSize: 0.95 * rem, lineHeight: 1.15 * rem, color: colors.black, textAlign: 'center' }}>
          {t(`wall.${frame.id}.title`)}
        </AppText>
        <AppText style={{ fontFamily: fonts.semiBold, fontSize: 0.95 * rem, lineHeight: 1.25 * rem, color: colors.ink, textAlign: 'center' }}>
          <Trans i18nKey={`wall.${frame.id}.role`} components={{ hl: <Highlight /> }} />
        </AppText>
      </View>
    </View>
  );
}

/** Speech bubble with the frame's thought; the tail points down-left. */
export function ThoughtBubble({ frame, style }: { frame: WallFrame; style?: StyleProp<ViewStyle> }) {
  const { t } = useTranslation();
  const { rem } = useBreakpoint();

  return (
    <View style={[{ pointerEvents: 'none' }, UNSELECTABLE, style]}>
      <View
        style={{
          backgroundColor: colors.white,
          borderWidth: 1.5,
          borderColor: colors.black,
          borderRadius: 1.1 * rem,
          paddingVertical: 0.5 * rem,
          paddingHorizontal: 0.8 * rem,
        }}
      >
        <AppText
          style={{ fontFamily: fonts.semiBold, fontStyle: 'italic', fontSize: 0.78 * rem, lineHeight: 1 * rem, color: colors.black, textAlign: 'center' }}
        >
          {t(`wall.${frame.id}.thought`)}
        </AppText>
      </View>
      <Svg width={1.4 * rem} height={1.1 * rem} viewBox="0 0 28 22" style={{ marginTop: -1.5, marginLeft: 1 * rem }}>
        <Path d="M2,0 C6,8 4,16 0,21 C9,18 16,10 20,0" fill={colors.white} stroke={colors.black} strokeWidth={1.5} strokeLinejoin="round" />
        <Path d="M3,-1 L19,-1" stroke={colors.white} strokeWidth={3} />
      </Svg>
    </View>
  );
}
