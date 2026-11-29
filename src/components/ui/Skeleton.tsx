import { Image, type ImageProps } from 'expo-image';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useBreakpoint } from '@/hooks/useBreakpoint';

const SKELETON_COLOR = '#ECECEC';

// Web: CSS keyframes (React Native Web only builds them from StyleSheet.create).
const styles = StyleSheet.create({
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  box: { pointerEvents: 'none', userSelect: 'none' },
  // Appears only if loading takes a moment: content already in the cache never flashes a box.
  late: {
    animationKeyframes: { from: { opacity: 0 }, to: { opacity: 1 } },
    animationDuration: '250ms',
    animationDelay: '350ms',
    animationFillMode: 'both',
  },
  surface: { flex: 1, overflow: 'hidden', backgroundColor: SKELETON_COLOR },
  // A band of light that sweeps across the box (transform only, so it runs on the compositor).
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '60%',
    backgroundImage: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%)',
    animationKeyframes: { from: { transform: 'translateX(-110%)' }, to: { transform: 'translateX(180%)' } },
    animationDuration: '1400ms',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
} as unknown as Record<'fill' | 'box' | 'late' | 'surface' | 'shimmer', ViewStyle>);

/**
 * A grey box with a light sweeping across it (shimmer) that holds the place of content that has not
 * arrived yet, the way mobile apps do: the visitor sees that something is
 * coming and how big it is. Without `style` it fills its (positioned) parent.
 */
export function Skeleton({ style, radius = 0.75 }: { style?: StyleProp<ViewStyle>; /** Corner radius (rem). */ radius?: number }) {
  const { rem } = useBreakpoint();
  return (
    <View aria-hidden style={[style ?? styles.fill, styles.box, styles.late]}>
      <View style={[styles.surface, { borderRadius: radius * rem }]}>
        <View style={styles.shimmer} />
      </View>
    </View>
  );
}

interface LoadGroupValue {
  isReady: boolean;
  /** Adds a member; call `settle` when it has loaded (or failed), `leave` if it unmounts first. */
  join: () => { settle: () => void; leave: () => void };
}

const LoadGroupContext = createContext<LoadGroupValue | null>(null);

/** After the first member has arrived, the others get this long (ms) before the group shows anyway. */
const STRAGGLER_TIMEOUT = 10000;

/**
 * Pieces that only make sense together (the bench with its characters and
 * letters): nothing in the group shows until every member has loaded, so the
 * scene never assembles itself piece by piece in front of the visitor. The
 * group's owner draws one Skeleton over the area while it is not ready.
 */
export function LoadGroup({ children }: PropsWithChildren) {
  const [isReady, setIsReady] = useState(false);
  const counts = useRef({ total: 0, settled: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  const join = useCallback(() => {
    counts.current.total += 1;
    let isOpen = true;
    return {
      settle: () => {
        if (!isOpen) {
          return;
        }
        isOpen = false;
        counts.current.settled += 1;
        if (counts.current.settled >= counts.current.total) {
          setIsReady(true);
        } else if (!timer.current) {
          timer.current = setTimeout(() => setIsReady(true), STRAGGLER_TIMEOUT);
        }
      },
      leave: () => {
        if (isOpen) {
          isOpen = false;
          counts.current.total -= 1;
        }
      },
    };
  }, []);

  const value = useMemo(() => ({ isReady, join }), [isReady, join]);
  return <LoadGroupContext.Provider value={value}>{children}</LoadGroupContext.Provider>;
}

/**
 * For something that loads inside a LoadGroup: call `settle` when it has
 * loaded or failed. `isGroupReady` is true outside a group.
 */
export const useLoadMember = () => {
  const group = useContext(LoadGroupContext);
  const join = group?.join;
  const membership = useRef<ReturnType<LoadGroupValue['join']> | null>(null);
  const hasSettled = useRef(false);

  useEffect(() => {
    if (!join) {
      return;
    }
    const member = join();
    membership.current = member;
    if (hasSettled.current) {
      member.settle();
    }
    return () => {
      member.leave();
      membership.current = null;
    };
  }, [join]);

  const settle = useCallback(() => {
    hasSettled.current = true;
    membership.current?.settle();
  }, []);

  return { isInGroup: group !== null, isGroupReady: group ? group.isReady : true, settle };
};

/** True once the surrounding LoadGroup may show its contents (always true outside a group). */
export const useGroupReady = (): boolean => useContext(LoadGroupContext)?.isReady ?? true;

/**
 * An image with a skeleton box in its place until it has loaded (or failed).
 * `style` sizes and places the box; the picture fills it. Inside a LoadGroup
 * it stays hidden until the whole group is ready, and the group's own
 * skeleton stands in instead of one box per picture.
 */
export function LoadableImage({ style, onLoad, onError, ...props }: ImageProps) {
  const [isSettled, setIsSettled] = useState(false);
  const { isInGroup, isGroupReady, settle } = useLoadMember();
  const isShown = isSettled && isGroupReady;
  const finish = () => {
    setIsSettled(true);
    settle();
  };

  return (
    <View style={style as StyleProp<ViewStyle>}>
      {!isShown && !isInGroup && <Skeleton />}
      <Image
        {...props}
        // A group waits for all its pictures, so they must not wait to be scrolled near.
        loading={isInGroup ? 'eager' : props.loading}
        style={{ width: '100%', height: '100%', opacity: isShown ? 1 : 0 }}
        onLoad={(event) => {
          finish();
          onLoad?.(event);
        }}
        onError={(event) => {
          finish();
          onError?.(event);
        }}
      />
    </View>
  );
}

/**
 * The contents of a LoadGroup that should appear in one go: laid over the
 * whole (positioned) parent and invisible until the group is ready, with
 * `placeholder` (skeleton boxes) shown in the meantime.
 */
export function LoadGroupReveal({ placeholder, children }: PropsWithChildren<{ placeholder: ReactNode }>) {
  const isReady = useGroupReady();
  return (
    <>
      {!isReady && placeholder}
      <View pointerEvents={isReady ? 'box-none' : 'none'} style={[styles.fill, { opacity: isReady ? 1 : 0 }]}>
        {children}
      </View>
    </>
  );
}
