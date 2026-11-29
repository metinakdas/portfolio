import { Image } from 'expo-image';
import { lazy, Suspense, useCallback, useState, type ComponentRef } from 'react';
import { View } from 'react-native';

import { ChunkBoundary } from '@/components/ui/ChunkBoundary';
import { Skeleton } from '@/components/ui/Skeleton';
import { useOnScreen } from '@/hooks/useOnScreen';
import { usePageReady } from '@/hooks/usePageReady';
import { canUseWebGL2 } from '@/utils/webgl';
import { prefersReducedMotion } from '@/utils/motion';

import type { RiveAnimationProps } from './RiveAnimation.types';

/** The runtime is its own JavaScript chunk: pages that never show an animation never download it. */
const RivePlayer = lazy(() =>
  // One more try after a network blip; a second failure is caught by the boundary below.
  import('./RivePlayer.web').catch(() => new Promise((resolve) => setTimeout(resolve, 1500)).then(() => import('./RivePlayer.web'))),
);

/** How far outside the viewport (px) an animation is loaded and kept drawing. */
const NEAR_SCREEN = 300;

/**
 * Plays a Rive animation (state machine) with the canvas runtime; shows `fallback` where it could not draw.
 *
 * To keep the page light, an animation is only created once it comes near the
 * screen, stops drawing while it is off screen, and (`enableSettling`) also
 * stops while its state machine has nothing to animate, waking up on pointer input.
 */
export function RiveAnimation({ src, artboard, stateMachine = 'State Machine 1', style, surfaceAspect, fallback, placeholder, eager = false }: RiveAnimationProps) {
  const { ref, isOnScreen, hasBeenOnScreen } = useOnScreen<ComponentRef<typeof View>>(NEAR_SCREEN);
  // The runtime (its JavaScript chunk and ~800 KB of WebAssembly) is only fetched after the page has loaded.
  const isPageReady = usePageReady();
  const still = placeholder !== undefined ? { uri: placeholder } : fallback;
  // With reduced motion and a still to show, the animation is never loaded.
  const hasBeenNear = (eager || hasBeenOnScreen) && isPageReady && !(still !== undefined && prefersReducedMotion());
  const [isReady, setIsReady] = useState(false);
  const [isStillLoaded, setIsStillLoaded] = useState(false);
  const handleReady = useCallback(() => setIsReady(true), []);
  const canDraw = fallback === undefined || canUseWebGL2();

  return (
    <View ref={ref} style={style} accessible={false}>
      {!canDraw ? (
        <Image accessibilityLabel="" source={fallback} contentFit="contain" style={{ width: '100%', height: '100%' }} />
      ) : (
        <>
          {/* Neither the still nor the animation has arrived yet: a skeleton box holds the place (not for the small faces inside the title, whose stills are already in the cache from the page itself). */}
          {placeholder === undefined && fallback !== undefined && !isReady && !isStillLoaded && <Skeleton />}
          {/* The still stands in until the animation has loaded, so the spot is never empty. */}
          {still !== undefined && !isReady && (
            // A stretched surface (see `surfaceAspect`) fills its box; so must its still.
            <Image
              accessibilityLabel=""
              source={still}
              contentFit={surfaceAspect ? 'fill' : 'contain'}
              onLoad={() => setIsStillLoaded(true)}
              style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
            />
          )}
          {hasBeenNear && (
            // If the runtime cannot be loaded the still simply stays; the rest of the page is untouched.
            <ChunkBoundary fallback={null}>
              <Suspense fallback={null}>
                <RivePlayer src={src} artboard={artboard} stateMachine={stateMachine} surfaceAspect={surfaceAspect} isOnScreen={isOnScreen} onReady={handleReady} />
              </Suspense>
            </ChunkBoundary>
          )}
        </>
      )}
    </View>
  );
}
