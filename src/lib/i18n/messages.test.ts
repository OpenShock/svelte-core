import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The compiler accepts a malformed placeholder such as `{count` and ships it as
// text, so the message files are checked here.
const dir = new URL('../../../messages/', import.meta.url);
const read = (file: string): Record<string, string> =>
  JSON.parse(readFileSync(new URL(file, dir), 'utf8'));

const placeholder = /\{\{(\w+)\}\}/g;
const names = (text: string) =>
  [...new Set([...text.matchAll(placeholder)].map((m) => m[1]))].sort();

const english = read('en.json');
// Languages have different plural forms, so each is compared with English `_other`.
const source = (key: string) =>
  english[key] ?? english[key.replace(/_(zero|one|two|few|many|other)$/, '_other')];

describe.each(readdirSync(dir).filter((file) => file.endsWith('.json')))('%s', (file) => {
  const entries = Object.entries(read(file));

  it('has only well-formed placeholders', () => {
    const malformed = entries.filter(([, text]) =>
      /[{}]|\$t\(/.test(text.replace(placeholder, ''))
    );
    expect(malformed).toEqual([]);
  });

  it('uses the same placeholders as English', () => {
    const different = entries.filter(([key, text]) => {
      const original = source(key);
      return original === undefined || names(text).join() !== names(original).join();
    });
    expect(different).toEqual([]);
  });
});
