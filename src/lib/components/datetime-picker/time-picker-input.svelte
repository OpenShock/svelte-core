<script lang="ts" module>
  import type { Time as TimeType } from '@internationalized/date';
  import type { WithElementRef } from 'bits-ui';
  import type { HTMLInputAttributes } from 'svelte/elements';

  export type TimePickerInputProps = WithElementRef<HTMLInputAttributes> & {
    type?: string;
    value?: string;
    name?: string;
    files?: FileList | undefined;
    picker: TimePickerType;
    time: TimeType | undefined;
    setTime?: (time: TimeType) => void;
    period?: Period;
    onRightFocus?: () => void;
    onLeftFocus?: () => void;
  };
</script>

<script lang="ts">
  import { Time } from '@internationalized/date';
  import { Input } from '@openshock/svelte-core/components/ui/input/index.js';
  import { cn } from '@openshock/svelte-core/utils/index.js';
  import {
    type Period,
    type TimePickerType,
    getArrowByType,
    getDateByType,
    getTypedValue,
    setDateByType,
  } from './time-picker-utils';

  let {
    class: className,
    type = 'tel',
    value,
    files: _files,

    id,
    name,
    time = $bindable(new Time(0, 0)),
    setTime,
    picker,
    period,
    onLeftFocus,
    onRightFocus,

    onkeydown,
    onchange,

    ref = $bindable(null),

    ...restProps
  }: TimePickerInputProps = $props();

  const uid = $props.id();

  let flag = $state<boolean>(false);

  // derived display value, updates when `time` or `picker` change
  let calculatedValue = $derived.by(() => getDateByType(time, picker));

  $effect(() => {
    if (flag) {
      const timer = setTimeout(() => {
        flag = false;
      }, 2000);
      return () => clearTimeout(timer);
    }
  });

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Tab') return;

    const isNavKey = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key);
    const isDigit = e.key >= '0' && e.key <= '9';

    if (isNavKey || isDigit) {
      e.preventDefault();
    }

    if (e.key === 'ArrowRight') onRightFocus?.();
    if (e.key === 'ArrowLeft') onLeftFocus?.();

    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      const step = e.key === 'ArrowUp' ? 1 : -1;
      const newValue = getArrowByType(calculatedValue, step, picker);

      if (flag) flag = false;

      const tempTime = time.copy();
      time = setDateByType(tempTime, newValue, picker, period);
      setTime?.(time);
    }

    if (isDigit) {
      const newVal = getTypedValue(calculatedValue, e.key, flag, picker);
      if (flag) onRightFocus?.();
      flag = !flag;

      const tempTime = time.copy();
      time = setDateByType(tempTime, newVal, picker, period);
      setTime?.(time);
    }
  }
</script>

<Input
  bind:ref
  id={id ?? `${uid}-${picker}`}
  name={name || picker}
  class={cn(
    'w-12 text-center font-mono text-base tabular-nums caret-transparent focus:bg-accent focus:text-accent-foreground [&::-webkit-inner-spin-button]:appearance-none',
    className
  )}
  value={value || calculatedValue}
  onchange={(e) => {
    e.preventDefault();
    onchange?.(e);
  }}
  {type}
  inputmode="decimal"
  onkeydown={(e) => {
    onkeydown?.(e);
    handleKeyDown(e);
  }}
  {...restProps}
/>
