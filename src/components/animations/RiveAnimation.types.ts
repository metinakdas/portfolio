import type { ImageSource } from 'expo-image';
import type { StyleProp, ViewStyle } from 'react-native';

export interface RiveAnimationProps {
  /** Path of the `.riv` file inside `public/` (served from the web root). */
  src: string;
  artboard?: string;
  stateMachine?: string;
  style?: StyleProp<ViewStyle>;
  /**
   * Draw on a surface of this width/height ratio and stretch it to the box.
   * Some faces are drawn on a fixed-size surface before their final layout, so the
   * artwork shows squeezed; this reproduces that look.
   */
  surfaceAspect?: number;
  /**
   * Still image shown until the animation has loaded, and wherever the Rive
   * runtime cannot draw (native, or a browser without WebGL2).
   */
  fallback?: ImageSource | number;
  /**
   * Web address of a still frame of this animation (a file in `public/`), shown
   * until the animation itself has loaded: the runtime takes seconds to arrive,
   * and without it the spot would pop in late. Unlike `fallback`, it never
   * replaces the animation.
   */
  placeholder?: string;
  /** Load as soon as the page has finished loading instead of when the animation comes near the screen. */
  eager?: boolean;
}
