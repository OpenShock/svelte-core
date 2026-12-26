<script lang="ts">
  import { m } from '@openshock/svelte-core/paraglide/messages.js';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { buttonVariants } from '@openshock/svelte-core/components/ui/button/index.js';
  import { getStepperRootContext } from './stepper-state.svelte.js';
  import type { StepperPreviousProps } from './types.js';

  let {
    class: className,
    children,
    disabled,
    onclick,
    ...restProps
  }: StepperPreviousProps = $props();

  const root = getStepperRootContext();

  function handleClick(e: MouseEvent & { currentTarget: HTMLButtonElement }) {
    if (onclick) {
      (onclick as (e: MouseEvent & { currentTarget: HTMLButtonElement }) => void)(e);
    }
    if (!e.defaultPrevented) {
      root.prevStep();
    }
  }
</script>

<button
  type="button"
  disabled={disabled || root.isFirstStep}
  onclick={handleClick}
  class={cn(buttonVariants({ variant: 'outline' }), className)}
  {...restProps}
>
  {#if children}
    {@render children()}
  {:else}
    {m.common_previous()}
  {/if}
</button>
