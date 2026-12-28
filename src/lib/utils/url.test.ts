import { describe, expect, it } from 'vitest';
import { isSafeHref } from './url';

describe('isSafeHref', () => {
  it.each(['https://example.com', 'http://example.com', 'mailto:a@b.c', '/reset', '#help'])(
    'allows %s',
    (href) => expect(isSafeHref(href)).toBe(true)
  );

  it.each([
    'javascript:alert(1)',
    ' JavaScript:alert(1)',
    'java\tscript:alert(1)',
    'data:text/html,x',
  ])('rejects %j', (href) => expect(isSafeHref(href)).toBe(false));
});
