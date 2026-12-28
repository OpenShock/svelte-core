import { ZonedDateTime, parseZonedDateTime } from '@internationalized/date';
import { flushSync, mount, tick, unmount } from 'svelte';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import DateTimePicker from './date-time-picker.svelte';

// The icon barrel makes Vite transform thousands of components; load only what is used.
vi.mock('@lucide/svelte', async () => ({
  CalendarIcon: (await import('@lucide/svelte/icons/calendar')).default,
}));

async function setup(date: string) {
  let current = $state.raw<ZonedDateTime>(parseZonedDateTime(date));
  const app = mount(DateTimePicker, {
    target: document.body,
    props: {
      get date() {
        return current;
      },
      set date(value) {
        current = value;
      },
    },
  });
  onTestFinished(() => unmount(app));
  flushSync();

  const trigger = document.querySelector('button')!;
  return {
    trigger,
    get date() {
      return current;
    },
    set date(value) {
      current = value;
      flushSync();
    },
    async field(name: 'hours' | 'minutes') {
      const find = () => document.querySelector<HTMLInputElement>(`input[name="${name}"]`);
      if (!find()) {
        trigger.click();
        flushSync();
        await new Promise((r) => setTimeout(r, 20));
      }
      return find()!;
    },
  };
}

/** What the browser does for a soft-keyboard key: change the text, then report it. */
async function softType(input: HTMLInputElement, data: string, inputType = 'insertText') {
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Unidentified', bubbles: true }));
  input.value += data;
  input.dispatchEvent(new InputEvent('input', { data, inputType, bubbles: true }));
  await tick();
  flushSync();
}

describe('DateTimePicker', () => {
  it('keeps the rest of an externally changed date when one field is edited', async () => {
    const picker = await setup('2026-03-04T05:06:07[UTC]');
    picker.date = parseZonedDateTime('2027-08-09T10:11:12[UTC]');

    const minutes = await picker.field('minutes');
    expect(minutes.value).toBe('11');
    minutes.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    flushSync();

    expect(picker.date.toString()).toBe('2027-08-09T10:12:12+00:00[UTC]');
  });

  it('selects the current date in the calendar', async () => {
    const picker = await setup('2026-03-04T05:06:07[UTC]');
    await picker.field('hours');
    const selected = document.querySelector('[data-selected][data-value]');
    expect(selected?.getAttribute('data-value')).toBe('2026-03-04');
  });

  // At least one of these differs from the zone the tests run in.
  it.each(['Asia/Tokyo', 'America/New_York'])(
    'labels a date in its own zone (%s)',
    async (zone) => {
      const picker = await setup(`2026-01-15T03:45[${zone}]`);
      expect(picker.trigger.textContent).toContain('January 15');
      expect(picker.trigger.textContent).toContain('03:45');
      expect((await picker.field('hours')).value).toBe('03');
    }
  );

  it('accepts digits that only arrive as input events', async () => {
    const picker = await setup('2026-03-04T05:06:07[UTC]');
    const hours = await picker.field('hours');

    await softType(hours, '1');
    expect(picker.date.hour).toBe(15);
    expect(hours.value).toBe('15');

    await softType(hours, '2');
    expect(picker.date.hour).toBe(12);
    expect(hours.value).toBe('12');
  });

  it('accepts digits from a growing composition once each', async () => {
    const picker = await setup('2026-03-04T05:06:07[UTC]');
    const hours = await picker.field('hours');

    hours.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    await softType(hours, '1', 'insertCompositionText');
    await softType(hours, '12', 'insertCompositionText');
    expect(picker.date.hour).toBe(12);
    expect(hours.value).toBe('12');
  });

  it('restores the text after input that is not a digit', async () => {
    const picker = await setup('2026-03-04T05:06:07[UTC]');
    const hours = await picker.field('hours');

    await softType(hours, 'x');
    expect(hours.value).toBe('05');
    expect(picker.date.hour).toBe(5);
  });
});
