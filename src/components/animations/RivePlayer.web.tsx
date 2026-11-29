import { Alignment as CanvasAlignment, Fit as CanvasFit, Layout as CanvasLayout, Rive, RuntimeLoader } from '@rive-app/canvas';
import { Alignment, Fit, Layout, useRive } from '@rive-app/react-canvas';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { RiveAnimationProps } from './RiveAnimation.types';
import { riveAssetLoader } from './riveAssets.web';

// The runtime would otherwise download its WebAssembly from unpkg.com on every
// visit; scripts/copy-rive-wasm.mjs puts the matching file in public/rive/.
RuntimeLoader.setWasmUrl('/rive/rive.wasm');

/**
 * Drawing-surface density. Phones report up to 3x; 2x looks the same on these
 * drawings and has less than half the pixels to draw each frame.
 */
const surfaceRatio = () => Math.min(window.devicePixelRatio || 1, 2);

/** Stops the render loop of an instance while it is off screen; the runtime itself only pauses for hidden tabs. */
const useRenderWhileVisible = (rive: Rive | null, isOnScreen: boolean) => {
  useEffect(() => {
    if (!rive) {
      return;
    }
    if (isOnScreen) {
      rive.startRendering();
    } else {
      rive.stopRendering();
    }
  }, [isOnScreen, rive]);
};

/**
 * Canvas whose drawing surface keeps a fixed width/height ratio while CSS
 * stretches it over the box. Uses the bare runtime because the React wrapper
 * always re-fits the surface to the box.
 */
function StretchedRive({
  src,
  artboard,
  stateMachine,
  surfaceAspect,
  isOnScreen,
  onReady,
}: Required<Pick<RiveAnimationProps, 'src' | 'surfaceAspect'>> & Pick<RiveAnimationProps, 'artboard' | 'stateMachine'> & { isOnScreen: boolean; onReady: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rive, setRive] = useState<Rive | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ratio = surfaceRatio();
    const width = canvas.getBoundingClientRect().width;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round((width / surfaceAspect) * ratio));

    const instance = new Rive({
      src,
      canvas,
      artboard,
      stateMachine,
      autoplay: true,
      isTouchScrollEnabled: true,
      enableSettling: true,
      assetLoader: riveAssetLoader,
      layout: new CanvasLayout({ fit: CanvasFit.Contain, alignment: CanvasAlignment.Center }),
      onLoad: () => {
        setRive(instance);
        onReady();
      },
    });
    return () => {
      setRive(null);
      instance.cleanup();
    };
  }, [artboard, onReady, src, stateMachine, surfaceAspect]);

  useRenderWhileVisible(rive, isOnScreen);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />;
}

function FittedRive({
  src,
  artboard,
  stateMachine,
  isOnScreen,
  onReady,
}: Pick<RiveAnimationProps, 'src' | 'artboard' | 'stateMachine'> & { isOnScreen: boolean; onReady: () => void }) {
  const layout = useMemo(() => new Layout({ fit: Fit.Contain, alignment: Alignment.Center }), []);
  const { rive, RiveComponent } = useRive(
    {
      src,
      artboard,
      stateMachine,
      autoplay: true,
      layout,
      isTouchScrollEnabled: true,
      enableSettling: true,
      assetLoader: riveAssetLoader,
    },
    { customDevicePixelRatio: surfaceRatio() },
  );
  useRenderWhileVisible(rive, isOnScreen);
  useEffect(() => {
    if (rive) {
      onReady();
    }
  }, [onReady, rive]);
  return <RiveComponent style={{ width: '100%', height: '100%' }} />;
}

export interface RivePlayerProps extends Pick<RiveAnimationProps, 'src' | 'artboard' | 'stateMachine' | 'surfaceAspect'> {
  isOnScreen: boolean;
  /** Called once the animation has loaded and is drawing. */
  onReady: () => void;
}

/**
 * The Rive runtime and its canvases. Kept in its own module so the runtime's
 * JavaScript is a separate chunk, downloaded only when an animation is created
 * (see RiveAnimation.web.tsx).
 */
export default function RivePlayer({ surfaceAspect, ...rest }: RivePlayerProps) {
  return surfaceAspect ? <StretchedRive {...rest} surfaceAspect={surfaceAspect} /> : <FittedRive {...rest} />;
}
