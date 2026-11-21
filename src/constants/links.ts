export const CONTACT_EMAIL = 'metinakdas41@gmail.com';

export const SOCIAL_LINKS = {
  linkedin: 'https://www.linkedin.com/in/metinakdas/',
  email: `mailto:${CONTACT_EMAIL}`,
} as const;

export type SocialLinkId = keyof typeof SOCIAL_LINKS;
