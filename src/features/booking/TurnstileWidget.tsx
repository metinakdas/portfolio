export interface TurnstileWidgetProps {
  /** Called with a fresh token, or an empty string when the token expired or the check failed. */
  onToken: (token: string) => void;
}

/** Native has no Turnstile widget: the booking request goes without a token. */
export function TurnstileWidget(_props: TurnstileWidgetProps) {
  return null;
}
