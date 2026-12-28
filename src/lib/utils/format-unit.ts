import { getLocale } from '@openshock/svelte-core/paraglide/runtime.js';

export type TimeUnit = 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second';

// Relative labels re-render on a timer, so keep the formatters.
const durationFormats = new Map<string, Intl.NumberFormat>();
const elapsedFormats = new Map<string, Intl.RelativeTimeFormat>();

function cached<T>(cache: Map<string, T>, key: string, create: () => T): T {
  let format = cache.get(key);
  if (!format) {
    format = create();
    cache.set(key, format);
  }
  return format;
}

/** "2 hours" in the current locale. Locales `Intl` has no data for (`uwu`) get English. */
export function formatUnit(unit: TimeUnit, value: number): string {
  if (!Number.isFinite(value)) return `${value} ${unit}s`;

  const locale = getLocale();
  return cached(
    durationFormats,
    `${locale}:${unit}`,
    () =>
      new Intl.NumberFormat([locale, 'en'], {
        style: 'unit',
        unit,
        unitDisplay: 'long',
        useGrouping: false,
      })
  ).format(value);
}

/** "in 2 hours" or "2 hours ago" in the current locale. `value` is the absolute amount. */
export function formatRelativeUnit(unit: TimeUnit, value: number, past: boolean): string {
  if (!Number.isFinite(value)) {
    const text = formatUnit(unit, value);
    return past ? `${text} ago` : `in ${text}`;
  }

  const locale = getLocale();
  return cached(
    elapsedFormats,
    locale,
    () => new Intl.RelativeTimeFormat([locale, 'en'], { numeric: 'always' })
    // -0 formats as "0 seconds ago"
  ).format(past ? -value : value, unit);
}
