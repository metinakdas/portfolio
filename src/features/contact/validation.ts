export type TopicOption = 'meeting' | 'project' | 'feedback' | 'tech' | 'hello';

export const TOPIC_OPTIONS: readonly TopicOption[] = ['meeting', 'project', 'feedback', 'tech', 'hello'];

export interface ContactFormValues {
  topic: TopicOption | null;
  name: string;
  email: string;
  /** LinkedIn or personal site; optional. */
  profile: string;
  comments: string;
}

export type ContactFormErrorKey = 'required' | 'email' | 'comments';
export type ContactFormErrors = Partial<Record<keyof ContactFormValues, ContactFormErrorKey>>;

export const EMPTY_CONTACT_FORM: ContactFormValues = {
  topic: null,
  name: '',
  email: '',
  profile: '',
  comments: '',
};

export const EMAIL_PATTERN =/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_COMMENT_LENGTH = 40;

/**
 * Validates the contact form. Name and email are required (and the topic when
 * the form asks for it); comments are optional but must say a bit when filled in.
 */
export const validateContactForm = (values: ContactFormValues, requireTopic: boolean): ContactFormErrors => {
  const errors: ContactFormErrors = {};

  if (requireTopic && !values.topic) errors.topic = 'required';
  if (!values.name.trim()) errors.name = 'required';

  const email = values.email.trim();
  if (!email) errors.email = 'required';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'email';

  const comments = values.comments.trim();
  if (comments && comments.length < MIN_COMMENT_LENGTH) errors.comments = 'comments';

  return errors;
};
