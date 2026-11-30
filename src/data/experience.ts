import type { ImageSource } from 'expo-image';

import { images } from '@/assets/images';
import { LINKEDIN_PAGES } from '@/constants/links';
import { colors } from '@/constants/theme';
import type { Period } from '@/utils/date';

export type ExperienceId = 'seyirDeveloper' | 'seyirIntern' | 'seyirVolunteer' | 'dscLeader' | 'yavuzlar' | 'medyaBaba' | 'siberVatan' | 'university';

/** What the card's button does: open a page. */
export type ExperienceAction = { type: 'link'; url: string };

export interface ExperienceEntry {
  id: ExperienceId;
  /** Employer, school or organisation (a proper name, not translated). */
  company: string;
  period: Period;
  action: ExperienceAction;
  /** Colour of the offset card behind the main card. */
  accent: string;
  image: { desktop: ImageSource | number; mobile: ImageSource | number };
  /** Artwork overflowing the card (the waving bear). Offsets in rem from the card's top-left. */
  overlay?: {
    desktop: { source: ImageSource | number; x: number; y: number; w: number; h: number };
    mobile: { source: ImageSource | number; x?: number; y: number; w: number; h: number };
  };
  /** Graduation cap and diploma drawn over the window (the university card). */
  graduation?: {
    desktop: { x: number; y: number; w: number; h: number };
    mobile: { x: number; y: number; w: number; h: number };
  };
  /** Cyber security drawing over the window: a shield and terminal (team) or a laptop under a magnifier (training). */
  security?: {
    art: 'shield' | 'laptop';
    desktop: { x: number; y: number; w: number; h: number };
    mobile: { x: number; y: number; w: number; h: number };
  };
}

const seeOnLinkedIn: ExperienceAction = { type: 'link', url: LINKEDIN_PAGES.experience };

/**
 * Career entries (from the CV and LinkedIn), newest first. Each entry keeps
 * the illustration of the card slot it occupies in the design.
 */
export const EXPERIENCE: Record<ExperienceId, ExperienceEntry> = {
  seyirDeveloper: {
    id: 'seyirDeveloper',
    company: 'Seyir Mobil',
    period: { start: '2025-02-01T00:00:00Z', end: null },
    action: seeOnLinkedIn,
    accent: colors.cardBlue,
    image: { desktop: images.experience.alien, mobile: images.experience.alienMobile },
  },
  seyirIntern: {
    id: 'seyirIntern',
    company: 'Seyir Mobil',
    period: { start: '2024-07-01T00:00:00Z', end: '2025-02-01T00:00:00Z' },
    action: seeOnLinkedIn,
    accent: colors.orange,
    image: { desktop: images.experience.cat, mobile: images.experience.catMobile },
  },
  seyirVolunteer: {
    id: 'seyirVolunteer',
    company: 'Seyir Mobil',
    period: { start: '2023-08-01T00:00:00Z', end: '2024-06-01T00:00:00Z' },
    action: seeOnLinkedIn,
    accent: colors.orange,
    image: { desktop: images.experience.blueDog, mobile: images.experience.blueDogMobile },
  },
  dscLeader: {
    id: 'dscLeader',
    company: 'ZBEU DSC',
    period: { start: '2023-12-01T00:00:00Z', end: '2024-06-01T00:00:00Z' },
    action: seeOnLinkedIn,
    accent: colors.mint,
    image: { desktop: images.experience.bearWindow, mobile: images.experience.bearWindowMobile },
    overlay: {
      desktop: { source: images.experience.wavingBear, x: -3.94, y: 4, w: 23, h: 18.97 },
      mobile: { source: images.experience.wavingBearMobile, y: 3.5, w: 17.06, h: 11.36 },
    },
  },
  yavuzlar: {
    id: 'yavuzlar',
    company: 'Yavuzlar',
    period: { start: '2022-08-01T00:00:00Z', end: '2023-03-01T00:00:00Z' },
    action: seeOnLinkedIn,
    accent: colors.lime,
    image: { desktop: images.experience.emptyWindow, mobile: images.experience.emptyWindowMobile },
    security: {
      art: 'shield',
      desktop: { x: 0.18, y: 8.43, w: 23.62, h: 12.35 },
      mobile: { x: 0.19, y: 3.53, w: 21.25, h: 11.09 },
    },
  },
  medyaBaba: {
    id: 'medyaBaba',
    company: 'Medya BaBa',
    period: { start: '2022-06-01T00:00:00Z', end: '2022-09-01T00:00:00Z' },
    action: seeOnLinkedIn,
    accent: colors.yellow,
    image: { desktop: images.experience.frog, mobile: images.experience.trioMobile },
  },
  siberVatan: {
    id: 'siberVatan',
    company: 'Siber Vatan',
    period: { start: '2021-10-01T00:00:00Z', end: '2022-08-01T00:00:00Z' },
    action: seeOnLinkedIn,
    accent: colors.cardBlue,
    image: { desktop: images.experience.emptyWindow, mobile: images.experience.emptyWindowMobile },
    security: {
      art: 'laptop',
      desktop: { x: 0.18, y: 8.43, w: 23.62, h: 12.35 },
      mobile: { x: 0.19, y: 3.53, w: 21.25, h: 11.09 },
    },
  },
  university: {
    id: 'university',
    company: 'Bülent Ecevit Üniversitesi',
    period: { start: '2021-09-01T00:00:00Z', end: '2025-06-01T00:00:00Z' },
    action: { type: 'link', url: LINKEDIN_PAGES.education },
    accent: colors.lime,
    image: { desktop: images.experience.emptyWindow, mobile: images.experience.emptyWindowMobile },
    graduation: {
      desktop: { x: 0.18, y: 8.43, w: 23.62, h: 12.35 },
      mobile: { x: 0.19, y: 3.53, w: 21.25, h: 11.09 },
    },
  },
};

/**
 * Desktop shows two staggered columns. The right one starts higher (the
 * heading sits above the left one), so reading top to bottom across both
 * columns (right, left, right, ...) goes from the newest entry to the oldest,
 * which is what the timeline rail beside them relies on.
 */
export const EXPERIENCE_COLUMNS: readonly [readonly ExperienceId[], readonly ExperienceId[]] = [
  ['seyirIntern', 'seyirVolunteer', 'medyaBaba', 'university'],
  ['seyirDeveloper', 'dscLeader', 'yavuzlar', 'siberVatan'],
];

/** Newest first by start date, ending where it all started: university. Mobile lists them in this order. */
export const MOBILE_EXPERIENCE_ORDER: readonly ExperienceId[] = [
  'seyirDeveloper',
  'seyirIntern',
  'dscLeader',
  'seyirVolunteer',
  'yavuzlar',
  'medyaBaba',
  'siberVatan',
  'university',
];
