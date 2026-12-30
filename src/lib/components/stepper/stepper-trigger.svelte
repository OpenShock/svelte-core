<script lang="ts">
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { getStepperRootContext, getStepperItemContext } from './stepper-state.svelte.js';
  import type { StepperTriggerProps } from './types.js';

  let { class: className, children, disabled, ...restProps }: StepperTriggerProps = $props();

  const root = getStepperRootContext();
  const item = getStepperItemContext();

  let isDisabled = $derived(
    !!disabled || item.disabled || (root.linear && item.step > root.value.current)
  );

  function handleClick() {
    if (isDisabled) return;
    root.goToStep(item.step);
  }
</script>

<button
  type="button"
  role="tab"
  aria-selected={item.isActive}
  data-state={item.state}
  data-disabled={isDisabled || undefined}
  disabled={isDisabled}
  onclick={handleClick}
  class={cn(
    'inline-flex items-center gap-3 focus-visible:outline-hidden',
    root.orientation === 'horizontal' && 'max-sm:flex-col max-sm:gap-1 max-sm:text-center',
    isDisabled && 'cursor-not-allowed opacity-50',
    className
  )}
  {...restProps}
>
  {@render children?.()}
</button>
