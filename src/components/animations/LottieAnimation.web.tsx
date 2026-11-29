import { Image } from 'expo-image';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/Skeleton';
import { useOnScreen } from '@/hooks/useOnScreen';
import { usePageReady } from '@/hooks/usePageReady';
import { prefersReducedMotion } from '@/utils/motion';

import type { LottieAnimationProps } from './LottieAnimation.types';

/**
 * Plays a looping Lottie animation with lottie-web. The player is created as
 * soon as the page has finished loading (not when it scrolls into view: the
 * library and the animation file take seconds to arrive), and stays paused
 * while it is off screen. Until its first frame is drawn, the `fallback` still
 * image stands in, so the spot is never empty.
 */
export function LottieAnimation({ src, assetsPath, speed = 1, style, fallback }: LottieAnimationProps) {
  const { ref: containerRef, isOnScreen } = useOnScreen<ComponentRef<typeof View>>(300);
  const isPageReady = usePageReady();
  const [isDrawn, setIsDrawn] = useState(false);
  const [isStillLoaded, setIsStillLoaded] = useState(false);
  const playerRef = useRef<ComponentRef<typeof View>>(null);


  const controls = useRef<{ play: () => void; pause: () => void } | null>(null);
  const isOnScreenRef = useRef(isOnScreen);

  // Stop drawing frames while the animation is off screen.
  useEffect(() => {
    isOnScreenRef.current = isOnScreen;
    if (isOnScreen) {
      controls.current?.play();
    } else {
      controls.current?.pause();
    }
  }, [isOnScreen]);

  useEffect(() => {
    const container = playerRef.current as unknown as HTMLElement | null;
    // With reduced motion and a still to show, the player is never created.
    if (!container || !isPageReady || (fallback !== undefined && prefersReducedMotion())) {
      return;
    }

    let isDisposed = false;
    let destroy: (() => void) | undefined;

    void import('lottie-web').then(({ default: lottie }) => {
      if (isDisposed) {
        return;
      }
      const animation = lottie.loadAnimation({
        container,
        // Canvas, not SVG: the SVG renderer rewrites dozens of DOM attributes
        // every frame, which costs style, layout and repaint work on top.
        renderer: 'canvas',
        loop: true,
        // Off-screen animations start paused (see the effect above).
        autoplay: isOnScreenRef.current,
        path: src,
        assetsPath,
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet', clearCanvas: true, dpr: Math.min(window.devicePixelRatio || 1, 2) },
      });
      animation.setSpeed(speed);
      animation.addEventListener('DOMLoaded', () => !isDisposed && setIsDrawn(true));
      controls.current = animation;
      destroy = () => {
        controls.current = null;
        animation.destroy();
      };
    }).catch(() => {
      // The library could not be loaded: the still stays.
    });

    return () => {
      isDisposed = true;
      destroy?.();
    };
  }, [assetsPath, fallback, isPageReady, speed, src]);

  return (
    <View ref={containerRef} style={style} accessible={false}>
      {!isDrawn && !isStillLoaded && <Skeleton />}
      {fallback !== undefined && !isDrawn && (
        <Image accessibilityLabel="" source={fallback} contentFit="contain" style={StyleSheet.absoluteFill} onLoad={() => setIsStillLoaded(true)} />
      )}
      <View ref={playerRef} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}
