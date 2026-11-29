import type { ImageSource } from 'expo-image';

import { images } from '@/assets/images';
import { colors } from '@/constants/theme';
import type { Placement } from '@/utils/layout';

export type WallFrameId =
  | 'me'
  | 'hometown'
  | 'aiCoding'
  | 'graduate'
  | 'agents'
  | 'llm'
  | 'rag'
  | 'prompt'
  | 'review'
  | 'sideProjects';

export interface WallFrame {
  id: WallFrameId;
  /** Big text on the framed poster (a name or symbol, not translated). */
  poster: string;
  /** Small line under the poster text (proper noun, not translated). */
  caption?: string;
  /** A picture (e.g. my illustrated portrait) shown instead of the poster word. */
  photo?: ImageSource | number;
  /** Poster background. */
  paper: string;
  /** Colour of the label's offset shadow. */
  accent: string;
  /** Hanging frame, rem from the section top (desktop). */
  frame: Placement & { h: number };
  /** Name tag overlapping the frame. */
  label: Placement;
  /** Thought bubble shown while the frame is hovered (or its turn comes). */
  thought: Placement;
}

/** Frames beside the intro cards (desktop). */
export const INTRO_WALL: readonly WallFrame[] = [
  {
    id: 'me',
    poster: 'MA',
    photo: images.wall.me,
    paper: colors.skySoft,
    accent: colors.cardBlue,
    frame: { x: 12.5, y: 3.04, w: 12.5, h: 18.75 },
    label: { x: 9.4, y: 18.9, w: 13.38 },
    thought: { x: 14.2, y: 4.6, w: 12 },
  },
  {
    id: 'hometown',
    poster: '41',
    caption: 'KOCAELİ',
    paper: colors.peachSoft,
    accent: colors.orange,
    frame: { x: 30.5, y: 0.6, w: 12.5, h: 18.75 },
    label: { x: 32.6, y: 15.8, w: 11 },
    thought: { x: 31, y: 2.4, w: 12 },
  },
  {
    id: 'aiCoding',
    poster: 'AI',
    caption: 'CLAUDE CODE',
    paper: colors.limeSoft,
    accent: colors.orange,
    frame: { x: 29.05, y: 25.31, w: 12.5, h: 18.75 },
    label: { x: 31.54, y: 41.56, w: 12.5 },
    thought: { x: 26.4, y: 26.63, w: 13 },
  },
  {
    id: 'graduate',
    poster: "'25",
    caption: 'BEÜ',
    paper: colors.butterSoft,
    accent: colors.yellow,
    frame: { x: 16.83, y: 37.63, w: 12.5, h: 18.75 },
    label: { x: 13.71, y: 52.4, w: 12.5 },
    thought: { x: 20.45, y: 38.57, w: 13 },
  },
];

/** Frames of the second about block: how I work with AI (desktop). */
export const WORK_WALL: readonly WallFrame[] = [
  {
    id: 'agents',
    poster: 'AGENT',
    caption: 'AUTOMATION',
    paper: colors.lavenderSoft,
    accent: colors.cardBlue,
    frame: { x: -39.09, y: 39.19, w: 12.5, h: 18.75 },
    label: { x: -42.09, y: 54.6, w: 11.63 },
    thought: { x: -37.4, y: 41.6, w: 13 },
  },
  {
    id: 'llm',
    poster: 'LLM',
    caption: 'NLP',
    paper: colors.peachSoft,
    accent: colors.orange,
    frame: { x: -25.21, y: 39.19, w: 12.5, h: 18.75 },
    label: { x: -20.59, y: 54.6, w: 10.75 },
    thought: { x: -23.4, y: 41.6, w: 13.75 },
  },
  {
    id: 'rag',
    poster: 'RAG',
    caption: 'OLLAMA',
    paper: colors.mint,
    accent: colors.cardBlue,
    frame: { x: 15.83, y: 3.88, w: 12.5, h: 18.75 },
    label: { x: 11.73, y: 19.8, w: 12.83 },
    thought: { x: 14.24, y: 5.19, w: 13 },
  },
  {
    id: 'prompt',
    poster: 'PROMPT',
    paper: colors.limeSoft,
    accent: colors.lime,
    frame: { x: 29.66, y: 13.2, w: 12.5, h: 18.75 },
    label: { x: 32.23, y: 28.6, w: 12.83 },
    thought: { x: 33.6, y: 11.66, w: 12 },
  },
  {
    id: 'review',
    poster: 'REVIEW',
    caption: 'AI + HUMAN',
    paper: colors.skySoft,
    accent: colors.cardBlue,
    frame: { x: 14.04, y: 30.03, w: 12.5, h: 18.75 },
    label: { x: 18.4, y: 46.2, w: 11.5 },
    thought: { x: 15.96, y: 32.84, w: 13 },
  },
  {
    id: 'sideProjects',
    poster: '</>',
    paper: colors.butterSoft,
    accent: colors.orange,
    frame: { x: 32.61, y: 39.75, w: 12.5, h: 18.75 },
    label: { x: 28.51, y: 55.4, w: 12.83 },
    thought: { x: 31.02, y: 42.56, w: 13 },
  },
];

/** Order in which the desktop thought bubbles take turns. */
export const THOUGHT_ORDER: readonly WallFrameId[] = [...INTRO_WALL, ...WORK_WALL].map((frame) => frame.id);
