import { Image } from 'expo-image';
import { View } from 'react-native';

import type { RiveAnimationProps } from './RiveAnimation.types';

/**
 * Native stand-in for the web Rive player: shows the static fallback image.
 * Adding `rive-react-native` (development build required) would animate it.
 */
export function RiveAnimation({ style, fallback }: RiveAnimationProps) {
  return (
    <View style={style} accessible={false}>
      {fallback !== undefined && <Image accessibilityLabel="" source={fallback} contentFit="contain" style={{ flex: 1 }} />}
    </View>
  );
}
