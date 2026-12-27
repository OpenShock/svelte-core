import { formatRelativeUnit, formatUnit, type TimeUnit } from './format-unit';

function largestUnit(durationMs: number): [TimeUnit, number] {
  const seconds = Math.floor(Math.abs(durationMs) / 1000);

  if (seconds >= 31536000) return ['year', Math.floor(seconds / 31536000)];
  if (seconds >= 2592000) return ['month', Math.floor(seconds / 2592000)];
  if (seconds >= 86400) return ['day', Math.floor(seconds / 86400)];
  if (seconds >= 3600) return ['hour', Math.floor(seconds / 3600)];
  if (seconds >= 60) return ['minute', Math.floor(seconds / 60)];
  return ['second', seconds];
}

/** The duration's largest unit, in the current locale: "2 hours". */
export function durationToString(durationMs: number) {
  return formatUnit(...largestUnit(durationMs));
}

/** Like `durationToString`, relative to now: "in 2 hours", or "2 hours ago" if negative. */
export function elapsedToString(elapsedMs: number) {
  return formatRelativeUnit(...largestUnit(elapsedMs), elapsedMs < 0);
}

/**
 * Formats a shocker control/limit duration (given in seconds) for display: always
 * in seconds with an `s` unit, rounded to one decimal (durations step in 0.1s),
 * dropping a trailing `.0` for whole numbers. e.g. 15 -> "15s", 1.5 -> "1.5s".
 */
export function formatDurationSeconds(seconds: number) {
  return `${Math.round(seconds * 10) / 10}s`;
}
