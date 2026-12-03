/**
 * What counts as clickable on the page: the pointing-hand cursor in public/index.html
 * (keep its list the same), the cursor dot (CursorTrail) and the click statistics
 * (ClickTracker). Things that react to a click without a button or link role opt in
 * with dataSet={{ cursor: 'pointer' }}.
 */
export const CLICKABLE =
  'a[href], button, [role="button"], [role="link"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], [role="option"], label[for], select, summary, [data-cursor="pointer"]';

export const DISABLED = ':disabled, [aria-disabled="true"]';
