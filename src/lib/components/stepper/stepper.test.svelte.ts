import { baseLocale, initCoreI18n } from '@openshock/svelte-core/i18n/index.js';
import { flushSync, mount, unmount } from 'svelte';
import { describe, expect, it, onTestFinished } from 'vitest';
import Harness from './stepper-harness.test.svelte';

function setup(steps: Record<string, number>, value: number) {
  const toItems = (s: Record<string, number>) =>
    Object.entries(s).map(([id, step]) => ({ id, step }));
  const props = $state({ items: toItems(steps), value });
  const app = mount(Harness, { target: document.body, props });
  onTestFinished(() => unmount(app));
  flushSync();

  return {
    props,
    setSteps(next: Record<string, number>) {
      props.items = toItems(next);
      flushSync();
    },
    button: (id: string) => document.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)!,
  };
}

describe('Stepper', () => {
  it('follows items that are renumbered', () => {
    const { props, setSteps, button } = setup({ pins: 1, wifi: 2, test: 3, done: 4 }, 1);

    setSteps({ wifi: 1, test: 2, done: 3 });

    expect(button('wifi').textContent?.trim()).toBe('1');
    expect(button('test').textContent?.trim()).toBe('2');
    expect(button('done').textContent?.trim()).toBe('3');
    expect(button('wifi').getAttribute('aria-selected')).toBe('true');
    expect(button('test').getAttribute('aria-selected')).toBe('false');

    button('test').click();
    flushSync();
    expect(props.value).toBe(2);
    expect(button('test').getAttribute('aria-selected')).toBe('true');

    button('done').click();
    flushSync();
    expect(button('next').disabled).toBe(true);
  });

  it('disables Next on the new last step after the last item is removed', () => {
    const { setSteps, button } = setup({ a: 1, b: 2, c: 3, d: 4 }, 3);
    expect(button('next').disabled).toBe(false);

    setSteps({ a: 1, b: 2, c: 3 });
    expect(button('next').disabled).toBe(true);
  });

  it('can only go back when the current item was removed', () => {
    const { props, setSteps, button } = setup({ a: 1, b: 2, c: 3 }, 3);

    setSteps({ a: 1, b: 2 });
    expect(button('next').disabled).toBe(true);

    button('previous').click();
    flushSync();
    expect(props.value).toBe(2);
  });

  it('labels its buttons in English by default', () => {
    const { button } = setup({ a: 1, b: 2 }, 1);
    expect(button('previous').textContent?.trim()).toBe('Back');
    expect(button('next').textContent?.trim()).toBe('Next');
  });

  it('labels its buttons in the current locale', () => {
    initCoreI18n({ getLocale: () => 'de' });
    onTestFinished(() => initCoreI18n({ getLocale: () => baseLocale }));

    const { button } = setup({ a: 1, b: 2 }, 1);
    expect(button('previous').textContent?.trim()).toBe('Zurück');
    expect(button('next').textContent?.trim()).toBe('Weiter');
  });
});
