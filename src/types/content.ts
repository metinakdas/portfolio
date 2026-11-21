export type MascotMood = 'happy' | 'wink' | 'cool';

export type ExperienceId = 'medyaBaba' | 'seyirMobilSummer' | 'seyirMobilLongTerm';

export interface ExperienceItem {
  id: ExperienceId;
  /** ISO 8601 date in UTC. */
  startDate: string;
  /** ISO 8601 date in UTC. */
  endDate: string;
  technologies: readonly string[];
  accentColor: string;
  mascotColor: string;
  mascotMood: MascotMood;
}

export type EducationId = 'university' | 'highSchool' | 'volunteer';

export interface EducationItem {
  id: EducationId;
  /** ISO 8601 date in UTC. */
  startDate: string;
  /** ISO 8601 date in UTC. */
  endDate: string;
  isFeatured: boolean;
}

export type CertificateId = 'penetrationTesting' | 'webSecurity' | 'whiteHat';

export interface CertificateItem {
  id: CertificateId;
  issuer: string;
  /** ISO 8601 date in UTC. */
  issuedAt: string;
  mascotColor: string;
}

export type FactId = 'location' | 'degree' | 'community' | 'oop' | 'english' | 'security';

export interface FactItem {
  id: FactId;
  mascotColor: string;
  mascotMood: MascotMood;
}

export interface TechnologyItem {
  name: string;
  color: string;
  /** Position on the orbit, in percent of the orbit box. */
  position: { top: number; left: number };
}
