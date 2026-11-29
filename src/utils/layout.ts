/**
 * A rectangle in rem.
 * `x` is the left edge relative to the horizontal centre of the viewport,
 * `y` is the top edge relative to the top of the parent section.
 */
export interface Placement {
  x: number;
  y: number;
  w: number;
  h?: number;
  rotate?: number;
}

/** Absolute style usable on views, images and animated components alike. */
export interface PlacementStyle {
  position: 'absolute';
  left: '50%';
  marginLeft: number;
  top: number;
  width: number;
  height?: number;
  transform?: { rotate: string }[];
}

/** Converts a rem placement into an absolute style anchored on the viewport centre. */
export const placeAt = (rem: number, { x, y, w, h, rotate }: Placement): PlacementStyle => ({
  position: 'absolute',
  left: '50%',
  marginLeft: x * rem,
  top: y * rem,
  width: w * rem,
  ...(h !== undefined && { height: h * rem }),
  ...(rotate ? { transform: [{ rotate: `${rotate}deg` }] } : null),
});

/**
 * Style for interface chrome and decoration that should feel part of the page:
 * dragging the mouse over it or pressing Ctrl+A does not highlight it. Clicks
 * and focus are untouched. Real content text is left selectable.
 * (Images, SVGs and anything with a button or link role get the same treatment
 * from the global rules in public/index.html.)
 */
export const UNSELECTABLE = { userSelect: 'none' } as const;
