/** Sections reachable from the navbar, in page order. */
export const SECTION_IDS = ['about', 'experience', 'projects', 'skills', 'resume', 'contact'] as const;

export type SectionId = (typeof SECTION_IDS)[number];
