const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const longDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Formats a UTC date as e.g. `Dec 6, 2026`. */
export function formatShortDate(date: Date): string {
  return shortDateFormatter.format(date);
}

/** Formats a UTC date as e.g. `December 6, 2026`. */
export function formatLongDate(date: Date): string {
  return longDateFormatter.format(date);
}

/** Formats a UTC date as `YYYY-MM-DD`. */
export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
