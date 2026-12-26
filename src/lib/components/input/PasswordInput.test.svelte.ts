import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import PasswordInput from './PasswordInput.svelte';

// The icon barrel makes Vite transform thousands of components; load only what is used.
vi.mock('@lucide/svelte', async () => ({
  Eye: (await import('@lucide/svelte/icons/eye')).default,
  EyeOff: (await import('@lucide/svelte/icons/eye-off')).default,
}));

const lookups = vi.hoisted(() => new Map<string, PromiseWithResolvers<number>>());
vi.mock('@openshock/svelte-core/api/pwnedPasswords.js', () => ({
  checkPwnedCount: vi.fn((password: string) => {
    const lookup = Promise.withResolvers<number>();
    lookups.set(password, lookup);
    return lookup.promise;
  }),
}));

const FIRST = 'correct horse battery';
const SECOND = 'staple horse battery';

function setup(validate: boolean | 'pwned', value: string) {
  const props = $state({
    label: 'Password',
    value,
    validate,
    valid: false,
    onPwnedCheckError: vi.fn(),
  });
  const app = mount(PasswordInput, { target: document.body, props });
  onTestFinished(() => unmount(app));
  flushSync();

  return {
    props,
    type(next: string) {
      props.value = next;
      flushSync();
    },
    async advance(ms = 0) {
      await vi.advanceTimersByTimeAsync(ms);
      flushSync();
    },
  };
}

describe('PasswordInput breach lookup', () => {
  beforeEach(() => {
    lookups.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('accepts a valid password that is not breached', async () => {
    const { props, advance } = setup(true, FIRST);
    await advance(500);
    expect(props.valid).toBe(false);

    lookups.get(FIRST)!.resolve(0);
    await advance();
    expect(props.valid).toBe(true);
  });

  it('cancels the lookup when the password becomes too short before it starts', async () => {
    const { props, type, advance } = setup(true, FIRST);
    await advance(400);
    type('short');
    await advance(1000);

    expect(lookups.size).toBe(0);
    expect(props.valid).toBe(false);
  });

  it('ignores a result for a password that has since become too short', async () => {
    const { props, type, advance } = setup(true, FIRST);
    await advance(500);
    type('short');
    lookups.get(FIRST)!.resolve(0);
    await advance();

    expect(props.valid).toBe(false);
  });

  it('uses the latest result when responses arrive in reverse order', async () => {
    const { props, type, advance } = setup(true, FIRST);
    await advance(500);
    type(SECOND);
    await advance(500);

    lookups.get(SECOND)!.resolve(3);
    await advance();
    lookups.get(FIRST)!.resolve(0);
    await advance();

    expect(props.valid).toBe(false);
  });

  it('ignores a failure of an outdated lookup', async () => {
    const { props, type, advance } = setup(true, FIRST);
    await advance(500);
    type('short');
    lookups.get(FIRST)!.reject(new Error('offline'));
    await advance();

    expect(props.valid).toBe(false);
    expect(props.onPwnedCheckError).not.toHaveBeenCalled();
  });

  it('does not accept or look up an empty value in pwned mode', async () => {
    const { props, advance } = setup('pwned', '');
    await advance(1000);

    expect(lookups.size).toBe(0);
    expect(props.valid).toBe(false);
  });
});
