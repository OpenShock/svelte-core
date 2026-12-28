<script lang="ts">
  import { m } from '@openshock/svelte-core/paraglide/messages.js';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { buttonVariants } from '@openshock/svelte-core/components/ui/button/index.js';
  import { getStepperRootContext } from './stepper-state.svelte.js';
  import type { StepperNextProps } from './types.js';

  let { class: className, children, disabled, onclick, ...restProps }: StepperNextProps = $props();

  const root = getStepperRootContext();

  function handleClick(e: MouseEvent & { currentTarget: HTMLButtonElement }) {
    if (onclick) {
      (onclick as (e: MouseEvent & { currentTarget: HTMLButtonElement }) => void)(e);
    }
    if (!e.defaultPrevented) {
      root.nextStep();
    }
  }
</script>

<button
  type="button"
  disabled={disabled || root.isLastStep}
  onclick={handleClick}
  class={cn(buttonVariants({ variant: 'default' }), className)}
  {...restProps}
>
  {#if children}
    {@render children()}
  {:else}
    {m.common_next()}
  {/if}
</button>
