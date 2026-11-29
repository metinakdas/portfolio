/** The lift's track starts slightly above the about + portfolio wrapper (rem). */
export const TRACK_OFFSET = -2.73;
/** Height of the lift animation (rem). */
export const LIFT_HEIGHT = 34.37;

export interface StickyElevatorProps {
  /** Wrapper top in scroll-content coordinates (px). */
  trackTop: number;
  /** Wrapper height (px). */
  trackHeight: number;
}
