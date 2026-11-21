import { colors } from '@/constants/theme';
import type { ExperienceItem } from '@/types/content';

export const EXPERIENCE_ITEMS: readonly ExperienceItem[] = [
  {
    id: 'medyaBaba',
    startDate: '2022-06-01T00:00:00Z',
    endDate: '2022-09-01T00:00:00Z',
    technologies: ['HTML5', 'CSS', 'JavaScript'],
    accentColor: colors.blue,
    mascotColor: colors.lime,
    mascotMood: 'happy',
  },
  {
    id: 'seyirMobilSummer',
    startDate: '2023-06-01T00:00:00Z',
    endDate: '2023-09-01T00:00:00Z',
    technologies: ['Angular', 'jQuery'],
    accentColor: colors.orange,
    mascotColor: colors.purple,
    mascotMood: 'wink',
  },
  {
    id: 'seyirMobilLongTerm',
    startDate: '2024-06-01T00:00:00Z',
    endDate: '2025-01-01T00:00:00Z',
    technologies: ['Angular', 'jQuery', '.NET'],
    accentColor: colors.purple,
    mascotColor: colors.yellow,
    mascotMood: 'cool',
  },
];
