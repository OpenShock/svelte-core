<script lang="ts">
  import { m } from '@openshock/svelte-core/paraglide/messages.js';
  import { Time } from '@internationalized/date';
  import { Label } from '@openshock/svelte-core/components/ui/label/index.js';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import TimePickerInput from './time-picker-input.svelte';

  let {
    time = $bindable(new Time(0, 0)),

    view = 'labels',

    setTime,

    showSeconds = false,
  }: {
    time: Time | undefined;

    view?: 'labels' | 'dotted';

    setTime?: (time: Time) => void;

    showSeconds?: boolean;
  } = $props();

  const uid = $props.id();
  const hoursId = `${uid}-hours`;
  const minutesId = `${uid}-minutes`;
  const secondsId = `${uid}-seconds`;

  let minuteRef = $state<HTMLInputElement | null>(null);
  let hourRef = $state<HTMLInputElement | null>(null);
  let secondRef = $state<HTMLInputElement | null>(null);
</script>

<div class={cn('flex items-center gap-2', view === 'dotted' && 'gap-1')}>
  <div class="grid gap-1 text-center">
    {#if view === 'labels'}
      <Label for={hoursId} class="text-xs">{m.time_hours()}</Label>
    {/if}

    <TimePickerInput
      picker="hours"
      id={hoursId}
      bind:time
      bind:ref={hourRef}
      {setTime}
      onRightFocus={() => minuteRef?.focus()}
    />
  </div>

  {#if view === 'dotted'}
    <span class="-translate-y-0.5">:</span>
  {/if}

  <div class="grid gap-1 text-center">
    {#if view === 'labels'}
      <Label for={minutesId} class="text-xs">{m.time_minutes()}</Label>
    {/if}

    <TimePickerInput
      picker="minutes"
      id={minutesId}
      bind:time
      bind:ref={minuteRef}
      {setTime}
      onLeftFocus={() => hourRef?.focus()}
      onRightFocus={() => secondRef?.focus()}
    />
  </div>

  {#if view === 'dotted'}
    <span class="-translate-y-0.5">:</span>
  {/if}

  {#if showSeconds}
    <div class="grid gap-1 text-center">
      {#if view === 'labels'}
        <Label for={secondsId} class="text-xs">{m.time_seconds()}</Label>
      {/if}

      <TimePickerInput
        picker="seconds"
        id={secondsId}
        bind:time
        bind:ref={secondRef}
        {setTime}
        onLeftFocus={() => minuteRef?.focus()}
      />
    </div>
  {/if}
</div>
