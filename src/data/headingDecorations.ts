import { images } from '@/assets/images';
import type { HeadingDecorations } from '@/components/ui/RevealText';
import { RIVE } from '@/constants/animations';

/**
 * Hand-drawn marks attached to tagged words of the section headings.
 * The tags live in the translations (e.g. `Trust <bomb>Us.</bomb>`), so each
 * language decides which word carries which mark. Placements were measured on
 * the headings (with their letters at rest) and are expressed in em of the heading's font size,
 * relative to the tagged words. Some marks only exist on one breakpoint,
 * (e.g. the bomb follows a different word on mobile).
 */

export const ABOUT_TITLE_DECORATIONS: HeadingDecorations = {
  quote: [{ source: images.decor.quoteMark, desktop: { edge: 'left', dx: -0.437, dy: -0.227, w: 0.563, h: 0.583 } }],
  circle: [
    {
      source: images.about.circleMark,
      desktop: { edge: 'center', dx: 0.008, dy: -0.583, w: 3.54, h: 2.11, fit: { left: 0.654, right: 0.67 } },
      mobile: { edge: 'center', dx: -0.035, dy: -0.615, w: 3.625, h: 2.16, fit: { left: 0.74, right: 0.67 } },
    },
  ],
  eyes: [
    {
      source: images.about.eyes,
      desktop: { edge: 'right', dx: 0.366, dy: 0.013, w: 1.54, h: 1.197 },
      mobile: { edge: 'right', dx: -0.05, dy: -0.075, w: 1.53, h: 1.19 },
    },
  ],
};

export const WORK_TITLE_DECORATIONS: HeadingDecorations = {
  quote: [
    {
      source: images.decor.quoteMark,
      desktop: { edge: 'left', dx: -0.444, dy: -0.227, w: 0.563, h: 0.583 },
      mobile: { edge: 'left', dx: -0.69, dy: -0.42, w: 0.845, h: 0.875 },
    },
  ],
  cool: [
    {
      source: images.about.coolHighlight,
      desktop: { edge: 'left', dx: -0.534, dy: -0.797, w: 4, h: 2.93, fit: { left: 0.534, right: 0.81 } },
      mobile: { edge: 'left', dx: -0.58, dy: -0.605, w: 3.75, h: 2.745, fit: { left: 0.58, right: 0.52 } },
    },
  ],
  bomb: [{ source: images.about.bomb, desktop: { edge: 'right', dx: 0.21, dy: -0.337, w: 1.51, h: 1.417 } }],
  bombMobile: [{ source: images.about.bomb, mobile: { edge: 'right', dx: 0.005, dy: -0.2, w: 1, h: 0.94 } }],
};

export const EXPERIENCE_TITLE_DECORATIONS: HeadingDecorations = {
  pencil: [
    {
      source: images.experience.headingPencil,
      desktop: { edge: 'left', dx: -0.677, dy: -0.103, w: 1.23, h: 1.167 },
      mobile: { edge: 'left', dx: -1.38, dy: 0.02, w: 0.94, h: 0.89 },
    },
  ],
  underline: [
    {
      source: images.experience.underlineMark,
      desktop: { edge: 'left', dx: -0.477, dy: 0.72, w: 4.687, h: 0.873, fit: { left: 0.477, right: 1.21 } },
      mobile: { edge: 'left', dx: -0.33, dy: 0.66, w: 4.28, h: 0.8, fit: { left: 0.33, right: 1 } },
    },
  ],
  hand: [{ source: images.experience.peaceHand, desktop: { edge: 'right', dx: 0.2, dy: -0.25, w: 1.75, h: 1.79 } }],
  handMobile: [{ source: images.experience.peaceHand, mobile: { edge: 'right', dx: 0.275, dy: -0.26, w: 1.22, h: 1.25 } }],
};

export const SKILLS_TITLE_DECORATIONS: HeadingDecorations = {
  squiggle: [{ source: images.skills.doodle1, desktop: { edge: 'left', dx: -0.114, dy: -0.083, w: 1, h: 0.79 } }],
  tick: [
    {
      source: images.skills.doodle4,
      desktop: { edge: 'left', dx: -0.457, dy: 0.723, w: 0.52, h: 0.457 },
      mobile: { edge: 'left', dx: -0.26, dy: 0.46, w: 0.78, h: 0.685 },
    },
  ],
  slash: [
    {
      source: images.skills.doodle3,
      desktop: { edge: 'left', dx: -0.38, dy: 0.01, w: 0.397, h: 0.48 },
      mobile: { edge: 'left', dx: -0.585, dy: 0, w: 0.595, h: 0.72 },
    },
    { source: images.skills.doodle2, desktop: { edge: 'right', dx: 0, dy: 0, w: 1.437, h: 0.977 } },
  ],
};

export const CONTACT_TITLE_DECORATIONS: HeadingDecorations = {
  underline: [
    {
      source: images.contact.headingUnderline,
      desktop: { edge: 'left', dx: -0.052, dy: -0.1, w: 6.015, h: 2.345, fit: { left: 0.052, right: 1.518 } },
      mobile: { edge: 'left', dx: -1.42, dy: -0.32, w: 8.02, h: 3.127, fit: { left: 1.42, right: 2.153 } },
    },
  ],
  hand: [{ source: images.contact.headingHand, desktop: { edge: 'right', dx: 0.363, dy: -0.56, w: 1.735, h: 1.875 } }],
};

/**
 * Hero title: doodles and the animated faces that sit on its letters.
 * They fade in with the hero intro (800ms + 100ms steps); the alien face is
 * there from the start.
 */
export const HERO_LINE1_DECORATIONS: HeadingDecorations = {
  doodle1: [
    {
      source: images.hero.doodle1,
      fadeDelay: 800,
      desktop: { edge: 'left', dx: -0.083, dy: 0.005, w: 0.238, h: 0.205 },
      mobile: { edge: 'left', dx: -0.576, dy: -0.228, w: 0.552, h: 0.476 },
    },
  ],
  doodle2: [
    {
      source: images.hero.doodle2,
      fadeDelay: 900,
      desktop: { edge: 'left', dx: 2.543, dy: -0.045, w: 0.19, h: 0.2 },
      mobile: { edge: 'left', dx: 2.484, dy: -0.28, w: 0.252, h: 0.264 },
    },
  ],
  doodle3: [
    {
      source: images.hero.doodle3,
      fadeDelay: 1000,
      desktop: { edge: 'left', dx: 1.612, dy: -0.153, w: 0.345, h: 0.312 },
      mobile: { edge: 'right', dx: -0.1, dy: -0.264, w: 0.276, h: 0.248 },
    },
  ],
  bear: [{ rive: RIVE.heroBear, fadeDelay: 1100, desktop: { edge: 'right', dx: -0.878, dy: -0.221, w: 2.759, h: 1.429 } }],
  bearMobile: [{ rive: RIVE.heroBear, fadeDelay: 1100, mobile: { edge: 'right', dx: -0.856, dy: 0.2, w: 2, h: 1.116 } }],
  alienMobile: [{ rive: RIVE.heroAlien, fadeDelay: 0, mobile: { edge: 'left', dx: 0.676, dy: 0.06, w: 1.464, h: 1.42 } }],
};

export const HERO_LINE2_DECORATIONS: HeadingDecorations = {
  frog: [
    {
      rive: RIVE.heroFrog,
      fadeDelay: 1200,
      desktop: { edge: 'left', dx: 0.696, dy: 0.572, w: 1, h: 0.529 },
      mobile: { edge: 'left', dx: 0.572, dy: 0.42, w: 1.32, h: 0.776 },
    },
  ],
  alien: [{ rive: RIVE.heroAlien, fadeDelay: 0, desktop: { edge: 'right', dx: -0.464, dy: 0.274, w: 1.025, h: 0.974 } }],
};

export const PROJECTS_TITLE_DECORATIONS: HeadingDecorations = {
  underline: [
    {
      source: images.contact.headingUnderline,
      desktop: { edge: 'left', dx: -0.1, dy: 0.05, w: 6, h: 2.2, fit: { left: 0.1, right: 0.4 } },
      mobile: { edge: 'left', dx: -0.1, dy: 0.05, w: 6, h: 2.2, fit: { left: 0.1, right: 0.4 } },
    },
  ],
  sparkle: [
    {
      source: images.decor.sparklePair,
      desktop: { edge: 'right', dx: 0.15, dy: -0.45, w: 1.1, h: 1.34 },
      mobile: { edge: 'right', dx: 0.05, dy: -0.4, w: 0.9, h: 1.1 },
    },
  ],
};
