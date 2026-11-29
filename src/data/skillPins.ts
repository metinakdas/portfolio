export type DevQuoteId = 'readLater' | 'teaWalk' | 'order' | 'commitFix' | 'tests' | 'explain';

export interface SkillPin {
  quote: DevQuoteId;
  /** Pin position (rem, desktop, from the section top). */
  x: number;
  y: number;
  /** The chat card opens to the left of the pin instead of the right. */
  opensLeft: boolean;
  reactions: readonly [number, number, number];
}

/** Map pins around the meditating developer; each opens a note card. */
export const SKILL_PINS: readonly SkillPin[] = [
  { quote: 'readLater', x: -36.33, y: 49.73, opensLeft: false, reactions: [49, 22, 13] },
  { quote: 'teaWalk', x: -31.14, y: 26.32, opensLeft: false, reactions: [24, 17, 14] },
  { quote: 'order', x: 11.33, y: 16.49, opensLeft: true, reactions: [35, 25, 16] },
  { quote: 'commitFix', x: 1.6, y: 35.75, opensLeft: false, reactions: [57, 31, 22] },
  { quote: 'tests', x: 26.9, y: 29.07, opensLeft: true, reactions: [63, 37, 25] },
  { quote: 'explain', x: 32.09, y: 55.62, opensLeft: true, reactions: [48, 27, 15] },
];
