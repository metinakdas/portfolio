import { useEffect } from 'react';
import { Platform } from 'react-native';

import { colors } from '@/constants/theme';

const SIZE = 12;
/** Share of the remaining distance the dot covers per 60 Hz frame: lower trails further behind. */
const FOLLOW = 0.2;
/** Over something clickable the dot grows into a hollow ring, so the button's text stays readable. */
const HOVER_SCALE = 1.8;
/**
 * Shrinking back waits this long (ms): buttons lift a little on hover, so at their edge the
 * mouse can leave and re-enter them on every move, and the dot would keep pulsing.
 */
const SHRINK_DELAY = 150;
/** Same list as the pointing-hand cursor in public/index.html. */
const CLICKABLE =
  'a[href], button, [role="button"], [role="link"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], [role="option"], label[for], select, summary, [data-cursor="pointer"]';
const DISABLED = ':disabled, [aria-disabled="true"]';
/** The side colour of the site's 3D arrow cursor (public/cursor/arrow.png). */
const ARROW_BLUE = '#38c6ee';
const FRAME_MS = 1000 / 60;

/**
 * A small round dot that follows the mouse a little behind the arrow (web, mouse only;
 * touch screens have no cursor). It is a plain element outside the React tree, moved
 * with transforms, and the animation loop only runs while the dot is catching up.
 */
export function CursorTrail() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    const dot = document.createElement('div');
    dot.setAttribute('aria-hidden', 'true');
    Object.assign(dot.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: `${SIZE}px`,
      height: `${SIZE}px`,
      marginLeft: `${-SIZE / 2}px`,
      marginTop: `${-SIZE / 2}px`,
      boxSizing: 'border-box',
      borderRadius: '50%',
      border: `2px solid ${colors.black}`,
      background: ARROW_BLUE,
      pointerEvents: 'none',
      zIndex: '2147483646',
      opacity: '0',
      transition: 'opacity 200ms ease, scale 200ms ease, background-color 200ms ease, border-color 200ms ease',
      willChange: 'translate',
    });
    document.body.appendChild(dot);

    const target = { x: 0, y: 0 };
    const position = { x: 0, y: 0 };
    let frame = 0;
    let lastTime = 0;
    let isShown = false;
    let isGrown = false;
    let shrinkTimer: ReturnType<typeof setTimeout> | undefined;

    // The position goes in `translate`, not `transform`: the browser applies `scale` before
    // `transform`, so a grown dot would multiply its own position and jump across the screen.
    const place = () => {
      dot.style.translate = `${position.x}px ${position.y}px`;
    };

    const setGrown = (grow: boolean) => {
      clearTimeout(shrinkTimer);
      if (grow === isGrown) {
        return;
      }
      if (grow) {
        isGrown = true;
        dot.style.scale = String(HOVER_SCALE);
        dot.style.backgroundColor = 'transparent';
        dot.style.borderColor = ARROW_BLUE;
        return;
      }
      shrinkTimer = setTimeout(() => {
        isGrown = false;
        dot.style.scale = '1';
        dot.style.backgroundColor = ARROW_BLUE;
        dot.style.borderColor = colors.black;
      }, SHRINK_DELAY);
    };

    const step = (now: number) => {
      const elapsed = lastTime ? Math.min(now - lastTime, 100) : FRAME_MS;
      lastTime = now;
      const share = 1 - Math.pow(1 - FOLLOW, elapsed / FRAME_MS);
      position.x += (target.x - position.x) * share;
      position.y += (target.y - position.y) * share;
      place();
      if (Math.abs(target.x - position.x) < 0.1 && Math.abs(target.y - position.y) < 0.1) {
        frame = 0;
        lastTime = 0;
        return;
      }
      frame = requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        return;
      }
      target.x = event.clientX;
      target.y = event.clientY;
      if (!isShown) {
        position.x = target.x;
        position.y = target.y;
        place();
        dot.style.opacity = '1';
        isShown = true;
      }
      const isOverClickable = event.target instanceof Element && event.target.closest(CLICKABLE) !== null && event.target.closest(DISABLED) === null;
      setGrown(isOverClickable);
      if (!frame) {
        frame = requestAnimationFrame(step);
      }
    };

    const onLeave = () => {
      dot.style.opacity = '0';
      isShown = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(shrinkTimer);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      dot.remove();
    };
  }, []);

  return null;
}
