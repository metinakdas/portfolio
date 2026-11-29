import { createContext, type ComponentRef, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { View } from 'react-native';

import type { WallFrameId } from '@/data/wall';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useOnScreen } from '@/hooks/useOnScreen';

/** Thought bubble timings: fade in, hold, fade out (ms). */
export const THOUGHT_TIMING = { fadeIn: 1000, hold: 2000, fadeOut: 500, hoverFadeIn: 800 } as const;

export type ThoughtMode = 'cycle' | 'hover';

interface ThoughtCycleValue {
  /** Frame whose thought bubble is showing, if any. */
  activeId: WallFrameId | null;
  mode: ThoughtMode;
  hoverIn: (id: WallFrameId) => void;
  hoverOut: () => void;
}

const ThoughtCycleContext = createContext<ThoughtCycleValue | null>(null);

/**
 * On desktop the frames' thought bubbles appear one after another in an
 * endless loop. Hovering a frame pauses the loop and shows its bubble;
 * leaving hides it and resumes the loop. The loop rests while the wall is off screen.
 */
export function ThoughtCycleProvider({ order, children }: PropsWithChildren<{ order: readonly WallFrameId[] }>) {
  const { isMobile } = useBreakpoint();
  const [activeId, setActiveId] = useState<WallFrameId | null>(null);
  const [mode, setMode] = useState<ThoughtMode>('cycle');
  const [isPaused, setIsPaused] = useState(false);
  const step = useRef(0);
  const { ref, isOnScreen } = useOnScreen<ComponentRef<typeof View>>();

  useEffect(() => {
    if (isMobile || isPaused || !isOnScreen || order.length === 0) {
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const show = () => {
      setMode('cycle');
      setActiveId(order[step.current % order.length] ?? null);
      timer = setTimeout(hide, THOUGHT_TIMING.fadeIn + THOUGHT_TIMING.hold);
    };
    const hide = () => {
      setActiveId(null);
      timer = setTimeout(() => {
        step.current += 1;
        show();
      }, THOUGHT_TIMING.fadeOut);
    };
    show();
    return () => {
      clearTimeout(timer);
      setActiveId(null);
    };
  }, [isMobile, isPaused, isOnScreen, order]);

  const hoverIn = useCallback((id: WallFrameId) => {
    setIsPaused(true);
    setMode('hover');
    setActiveId(id);
  }, []);

  const hoverOut = useCallback(() => {
    setActiveId(null);
    setIsPaused(false);
  }, []);

  const value = useMemo(() => ({ activeId, mode, hoverIn, hoverOut }), [activeId, mode, hoverIn, hoverOut]);
  return (
    <ThoughtCycleContext.Provider value={value}>
      <View ref={ref} collapsable={false}>
        {children}
      </View>
    </ThoughtCycleContext.Provider>
  );
}

export const useThoughtCycle = (): ThoughtCycleValue | null => useContext(ThoughtCycleContext);
