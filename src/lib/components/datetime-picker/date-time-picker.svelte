<script lang="ts">
  import { m } from '@openshock/svelte-core/paraglide/messages.js';
  import {
    DateFormatter,
    type DateValue,
    Time,
    ZonedDateTime,
    getLocalTimeZone,
    now,
    toCalendarDate,
  } from '@internationalized/date';
  import { CalendarIcon } from '@lucide/svelte';
  import { buttonVariants } from '@openshock/svelte-core/components/ui/button/index.js';
  import { Calendar } from '@openshock/svelte-core/components/ui/calendar/index.js';
  import * as Popover from '@openshock/svelte-core/components/ui/popover/index.js';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import TimePicker from './time-picker.svelte';

  let contentRef = $state<HTMLElement | null>(null);

  let {
    date = $bindable<ZonedDateTime>(),
    setDate,
    locale = 'en-US',
  }: {
    date?: ZonedDateTime;
    setDate?: (date: DateValue) => void;
    /** BCP 47 tag used to format the selected date and the calendar. */
    locale?: string;
  } = $props();

  const df = $derived(
    new DateFormatter(locale, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
      // The fields below show the date in its own zone, so the label must too.
      timeZone: date?.timeZone,
    })
  );

  // Both follow the `date` prop (initially and on external changes). They are
  // writable deriveds so the child components can update them locally; every user
  // edit is written back to `date`, which re-derives the same value (no loop).
  let dateValue = $derived<DateValue | undefined>(date ? toCalendarDate(date) : undefined);
  let time = $derived(new Time(date?.hour ?? 0, date?.minute ?? 0, date?.second ?? 0));

  function onValueChange(_date: DateValue | undefined) {
    if (!_date) return;

    // empty start: fill in the current time as well
    const base = date ?? now(getLocalTimeZone());

    date = base.set({
      year: _date.year,
      month: _date.month,
      day: _date.day,
    });

    setDate?.(date);
  }

  function setTime(time: Time) {
    if (!date) date = now(getLocalTimeZone());

    date = date?.set({
      minute: time.minute,
      hour: time.hour,
      second: time.second,
    });

    setDate?.(date);
  }
</script>

<Popover.Root>
  <Popover.Trigger
    class={cn(
      buttonVariants({
        variant: 'outline',
        class: 'w-[280px] max-w-full justify-start text-left font-normal',
      }),
      !date && 'text-muted-foreground'
    )}
  >
    <CalendarIcon />
    <span class="min-w-0 truncate">{date ? df.format(date.toDate()) : m.date_pick()}</span>
  </Popover.Trigger>
  <Popover.Content bind:ref={contentRef} class="w-auto p-0">
    <div class="flex border-b p-2">
      <TimePicker bind:time setTime={(time) => time && setTime(time)} />
    </div>

    <Calendar {onValueChange} {locale} type="single" preventDeselect bind:value={dateValue} />
  </Popover.Content>
</Popover.Root>
