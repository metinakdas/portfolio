export const LINKEDIN_URL = 'https://www.linkedin.com/in/metinakdas/';
export const GITHUB_URL = 'https://github.com/metinakdas';
export const CONTACT_EMAIL = 'metinakdas41@gmail.com';
export const EMAIL_URL = `mailto:${CONTACT_EMAIL}`;

/** Sections of the LinkedIn profile that the "see more" links open. */
export const LINKEDIN_PAGES = {
  experience: `${LINKEDIN_URL}details/experience/`,
  education: `${LINKEDIN_URL}details/education/`,
  skills: `${LINKEDIN_URL}details/skills/`,
  certifications: `${LINKEDIN_URL}details/certifications/`,
} as const;

export const SOCIAL_LINKS = {
  linkedin: LINKEDIN_URL,
  github: GITHUB_URL,
  email: EMAIL_URL,
} as const;

export type SocialLinkId = keyof typeof SOCIAL_LINKS;

/** Order of the round social buttons in the navbar. */
export const SOCIAL_LINK_ORDER: readonly SocialLinkId[] = ['linkedin', 'github', 'email'];
