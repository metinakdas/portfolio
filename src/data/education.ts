import type { EducationItem } from '@/types/content';

export const EDUCATION_ITEMS: readonly EducationItem[] = [
  {
    id: 'highSchool',
    startDate: '2016-09-01T00:00:00Z',
    endDate: '2020-06-01T00:00:00Z',
    isFeatured: false,
  },
  {
    id: 'university',
    startDate: '2021-09-01T00:00:00Z',
    endDate: '2025-06-01T00:00:00Z',
    isFeatured: true,
  },
  {
    id: 'volunteer',
    startDate: '2023-09-01T00:00:00Z',
    endDate: '2024-05-01T00:00:00Z',
    isFeatured: false,
  },
];
