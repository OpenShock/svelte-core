<script lang="ts" module>
  import type { HTMLAttributes } from 'svelte/elements';
  import type { WithChildren, WithoutChildren } from 'bits-ui';
  import type { WithElementRef } from '@openshock/svelte-core/utils/shadcn.js';
  import type { ColorFormat } from './color.js';

  export type ColorPickerPropsWithoutHTML = WithChildren<{
    ref?: HTMLDivElement | null;
    value?: string;
    format?: ColorFormat;
    disabled?: boolean;
  }>;

  export type ColorPickerProps = ColorPickerPropsWithoutHTML &
    WithoutChildren<WithElementRef<HTMLAttributes<HTMLDivElement>>>;
</script>

<script lang="ts">
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { useColorPickerRoot } from './color-picker-state.svelte.js';

  let {
    ref = $bindable(null),
    value = $bindable('#000000'),
    format = $bindable('hex'),
    disabled = false,
    class: className,
    children,
    ...rest
  }: ColorPickerProps = $props();

  useColorPickerRoot({
    get value() {
      return value;
    },
    set value(v) {
      value = v;
    },
    get format() {
      return format;
    },
    set format(v) {
      format = v;
    },
    get disabled() {
      return disabled;
    },
  });
</script>

<div
  bind:this={ref}
  data-slot="color-picker"
  data-disabled={disabled ? '' : undefined}
  class={cn('flex w-64 flex-col gap-3 data-disabled:opacity-50', className)}
  {...rest}
>
  {@render children?.()}
</div>
