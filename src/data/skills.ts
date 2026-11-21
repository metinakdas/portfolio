import { colors } from '@/constants/theme';
import type { FactItem, TechnologyItem } from '@/types/content';

export const TECHNOLOGY_ITEMS: readonly TechnologyItem[] = [
  { name: '.NET Core', color: colors.purple, position: { top: 4, left: 50 } },
  { name: 'C#', color: colors.lime, position: { top: 20, left: 88 } },
  { name: 'Angular', color: colors.orange, position: { top: 52, left: 98 } },
  { name: 'MSSQL', color: colors.yellow, position: { top: 84, left: 84 } },
  { name: 'JavaScript', color: colors.yellow, position: { top: 96, left: 50 } },
  { name: 'HTML5', color: colors.orange, position: { top: 84, left: 16 } },
  { name: 'CSS', color: colors.blue, position: { top: 52, left: 2 } },
  { name: 'jQuery', color: colors.sky, position: { top: 20, left: 12 } },
];

export const PRIMARY_FACTS: readonly FactItem[] = [
  { id: 'location', mascotColor: colors.lime, mascotMood: 'happy' },
  { id: 'degree', mascotColor: colors.orange, mascotMood: 'cool' },
  { id: 'community', mascotColor: colors.blue, mascotMood: 'wink' },
];

export const SECONDARY_FACTS: readonly FactItem[] = [
  { id: 'oop', mascotColor: colors.purple, mascotMood: 'cool' },
  { id: 'english', mascotColor: colors.yellow, mascotMood: 'happy' },
  { id: 'security', mascotColor: colors.lime, mascotMood: 'wink' },
];
