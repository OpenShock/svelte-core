<script lang="ts">
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { StepperRootState, setStepperRootContext } from './stepper-state.svelte.js';
  import type { StepperRootProps } from './types.js';

  let {
    value = $bindable(1),
    onValueChange,
    orientation = 'horizontal',
    linear = false,
    class: className,
    children,
    ...restProps
  }: StepperRootProps = $props();

  const state = new StepperRootState({
    value: {
      get current() {
        return value!;
      },
      set current(v: number) {
        value = v;
        onValueChange?.(v);
      },
    },
    get orientation() {
      return orientation;
    },
    get linear() {
      return linear;
    },
  });

  setStepperRootContext(state);
</script>

<div
  data-orientation={orientation}
  data-linear={linear}
  class={cn('flex min-w-0 flex-col gap-6', className)}
  {...restProps}
>
  {@render children?.()}
</div>
