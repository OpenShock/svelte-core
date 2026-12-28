import { baseLocale, initCoreI18n } from '@openshock/svelte-core/i18n/index.js';
import 'temporal-polyfill/global';
import { afterEach, describe, expect, it } from 'vitest';
import { formatDuration, formatElapsed } from './temporal';
import { durationToString, elapsedToString } from './time';

const HOUR = 60 * 60 * 1000;
let locale: string = baseLocale;
initCoreI18n({ getLocale: () => locale });

describe('localized durations', () => {
  afterEach(() => {
    locale = baseLocale;
  });

  it('follows the current locale', () => {
    expect(elapsedToString(-2 * HOUR)).toBe('2 hours ago');

    locale = 'de';
    expect(durationToString(2 * HOUR)).toBe('2 Stunden');
    expect(elapsedToString(2 * HOUR)).toBe('in 2 Stunden');
    expect(elapsedToString(-2 * HOUR)).toBe('vor 2 Stunden');
    expect(formatDuration(Temporal.Duration.from({ days: 1 }))).toBe('1 Tag');
    expect(formatElapsed(Temporal.Duration.from({ days: -1 }))).toBe('vor 1 Tag');
  });

  it('uses English for locales Intl does not know', () => {
    locale = 'uwu';
    expect(durationToString(2 * HOUR)).toBe('2 hours');
    expect(elapsedToString(-2 * HOUR)).toBe('2 hours ago');
  });
});
