import { flushSync, mount, unmount } from 'svelte';
import { describe, expect, it, onTestFinished } from 'vitest';
import ChartStyle from './ui/chart/chart-style.svelte';
import type { ChartConfig } from './ui/chart/chart-utils.js';

// Lives outside ui/, which the shadcn regen deletes.
function css(id: string, config: ChartConfig) {
  const app = mount(ChartStyle, { target: document.body, props: { id, config } });
  onTestFinished(() => unmount(app));
  flushSync();
  return document.querySelector('style')?.textContent ?? '';
}

describe('ChartStyle', () => {
  it('writes color variables', () => {
    const text = css('chart-a', { sales: { color: 'var(--chart-1)' } });
    expect(text).toContain('--color-sales: var(--chart-1);');
  });

  it('leaves out keys and colors that could add CSS', () => {
    const text = css('chart-a', {
      ok: { color: '#fff' },
      bad: { color: 'red} body{display:none' },
      'x:1} body{color': { color: 'red' },
    });
    expect(text).toContain('--color-ok: #fff;');
    expect(text).not.toContain('body');
  });

  it('writes nothing for an id that could break the selector', () => {
    expect(css('chart-a] body{}', { ok: { color: 'red' } })).toBe('');
  });
});
