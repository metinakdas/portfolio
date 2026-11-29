import type { ImageSource } from 'expo-image';
import type { StyleProp, ViewStyle } from 'react-native';

export interface LottieAnimationProps {
  /** Path of the Lottie JSON inside `public/`. */
  src: string;
  /** Folder (inside `public/`) holding the animation's image assets. */
  assetsPath?: string;
  /** Playback speed; 1 is the animation's own pace, 0.5 half as fast. */
  speed?: number;
  style?: StyleProp<ViewStyle>;
  /** Still image shown until the player has drawn its first frame, and wherever the player is not available (native). */
  fallback?: ImageSource | number;
}
