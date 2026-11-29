import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { images } from '@/assets/images';
import { colors, fonts } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { UNSELECTABLE } from '@/utils/layout';

import { AppText } from './AppText';

/** Wordmark: "metin" hand-lettered, the surname spaced out below and a pair of doodle eyes. */
export function Logo({
  scale = 1,
  style,
  eyes,
}: {
  scale?: number;
  style?: StyleProp<ViewStyle>;
  /** Replaces the drawn eyes, e.g. with eyes that move; receives their width (px). */
  eyes?: (width: number) => ReactNode;
}) {
  const { rem } = useBreakpoint();
  const size = 2.05 * rem * scale;
  const ink = colors.black;

  return (
    <View style={[{ alignItems: 'flex-start' }, UNSELECTABLE, style]} accessible={false}>
      <AppText style={{ fontFamily: fonts.script, fontSize: size, lineHeight: size * 1.05, letterSpacing: 0, color: ink }}>metin</AppText>
      <AppText
        style={{
          fontFamily: fonts.bold,
          fontSize: size * 0.34,
          lineHeight: size * 0.4,
          letterSpacing: size * 0.13,
          color: ink,
          marginLeft: size * 0.08,
          marginTop: -size * 0.12,
        }}
      >
        AKDAŞ
      </AppText>
      {eyes ? (
        <View style={{ position: 'absolute', left: size * 2.55, top: -size * 0.04 }}>{eyes(size * 1.05)}</View>
      ) : (
        <Image
          accessibilityLabel=""
          source={images.about.eyes}
          contentFit="contain"
          style={{ position: 'absolute', left: size * 2.55, top: size * 0.02, width: size * 0.95, height: size * 0.6 }}
        />
      )}
    </View>
  );
}
