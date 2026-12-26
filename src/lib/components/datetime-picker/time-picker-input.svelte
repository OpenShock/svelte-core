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
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import {
    type Period,
    type TimePickerType,
    getArrowByType,
    getDateByType,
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
    oninput,
    oncompositionstart,

    ref = $bindable(null),

    ...restProps
  }: TimePickerInputProps = $props();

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

  function calculateNewValue(key: string) {
    const cur = calculatedValue.padStart(2, '0');
    const raw = flag ? cur[0] + key : key + cur[1];
    let num = Number.parseInt(raw, 10);

    num =
      picker === '12hours'
        ? Math.min(Math.max(num, 1), 12)
        : picker === 'hours'
          ? Math.min(Math.max(num, 0), 23)
          : Math.min(Math.max(num, 0), 60);

    return String(num).padStart(2, '0');
  }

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

    if (isDigit) typeDigit(e.key);
  }

  function typeDigit(digit: string) {
    const newVal = calculateNewValue(digit);
    if (flag) onRightFocus?.();
    flag = !flag;

    const tempTime = time.copy();
    time = setDateByType(tempTime, newVal, picker, period);
    setTime?.(time);
  }

  // Soft keyboards often report `key` as `Unidentified`, so their digits only show
  // up here (keydown prevents the input event for the keys it handled). The field's
  // text always follows `time`: the binding below discards the browser's own edit.
  let composed = '';
  function handleInput(e: Event & { currentTarget: HTMLInputElement }) {
    if (!(e instanceof InputEvent)) return;

    let typed = '';
    if (e.inputType === 'insertText') {
      typed = e.data ?? '';
    } else if (e.inputType === 'insertCompositionText') {
      // `data` is the whole composition so far; only the newly added part was typed.
      const data = e.data ?? '';
      if (data.startsWith(composed)) typed = data.slice(composed.length);
      else if (!composed.startsWith(data)) typed = data;
      composed = data;
    }

    for (const char of typed) {
      if (char >= '0' && char <= '9') typeDigit(char);
    }
  }
</script>

<Input
  bind:ref
  id={id || picker}
  name={name || picker}
  class={cn(
    'w-12 text-center font-mono text-base tabular-nums caret-transparent focus:bg-accent focus:text-accent-foreground [&::-webkit-inner-spin-button]:appearance-none',
    className
  )}
  bind:value={() => value || calculatedValue, () => {}}
  oninput={(e) => {
    oninput?.(e);
    handleInput(e);
  }}
  oncompositionstart={(e) => {
    composed = '';
    oncompositionstart?.(e);
  }}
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
