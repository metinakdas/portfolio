import { Image } from 'expo-image';
import { View } from 'react-native';

import type { LottieAnimationProps } from './LottieAnimation.types';

/** Native stand-in for the web Lottie player: shows the static fallback image. */
export function LottieAnimation({ style, fallback }: LottieAnimationProps) {
  return (
    <View style={style} accessible={false}>
      {fallback !== undefined && <Image accessibilityLabel="" source={fallback} contentFit="contain" style={{ flex: 1 }} />}
    </View>
  );
}
