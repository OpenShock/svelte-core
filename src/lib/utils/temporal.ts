import { formatRelativeUnit, formatUnit, type TimeUnit } from './format-unit';

export function durationBetween(from: Temporal.Instant, to: Temporal.Instant): Temporal.Duration {
  const tz = Temporal.Now.timeZoneId();
  return from.toZonedDateTimeISO(tz).until(to.toZonedDateTimeISO(tz), { largestUnit: 'year' });
}

function largestUnit(duration: Temporal.Duration): [TimeUnit, number] {
  const { years, months, days, hours, minutes, seconds } = duration.abs();

  if (years >= 1) return ['year', years];
  if (months >= 1) return ['month', months];
  if (days >= 1) return ['day', days];
  if (hours >= 1) return ['hour', hours];
  if (minutes >= 1) return ['minute', minutes];
  return ['second', seconds];
}

/** The duration's largest unit, in the current locale: "2 hours". */
export function formatDuration(duration: Temporal.Duration): string {
  return formatUnit(...largestUnit(duration));
}

/** Like `formatDuration`, relative to now: "in 2 hours", or "2 hours ago" if negative. */
export function formatElapsed(duration: Temporal.Duration): string {
  return formatRelativeUnit(...largestUnit(duration), duration.sign < 0);
}
