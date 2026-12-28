<script lang="ts">
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import {
    StepperItemState,
    getStepperRootContext,
    setStepperItemContext,
  } from './stepper-state.svelte.js';
  import type { StepperItemProps } from './types.js';

  let {
    step,
    disabled = false,
    completed = false,
    class: className,
    children,
    ...restProps
  }: StepperItemProps = $props();

  const root = getStepperRootContext();

  const itemState = new StepperItemState(root, {
    get step() {
      return step;
    },
    get disabled() {
      return disabled;
    },
    get completed() {
      return completed;
    },
  });

  setStepperItemContext(itemState);

  $effect(() => root.registerItem(itemState));
</script>

<div
  data-step={step}
  data-state={itemState.state}
  data-disabled={disabled || undefined}
  data-orientation={root.orientation}
  class={cn(
    'group flex items-center gap-2',
    root.orientation === 'vertical' ? 'flex-col' : 'max-sm:items-start max-sm:gap-1',
    className
  )}
  {...restProps}
>
  {@render children?.()}
</div>
