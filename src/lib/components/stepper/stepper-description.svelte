<script lang="ts">
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { getStepperItemContext } from './stepper-state.svelte.js';
  import type { StepperDescriptionProps } from './types.js';

  let { class: className, children, ...restProps }: StepperDescriptionProps = $props();

  const item = getStepperItemContext();
</script>

<p
  data-state={item.state}
  class={cn(
    'text-xs text-muted-foreground max-sm:group-data-[orientation=horizontal]:sr-only',
    className
  )}
  {...restProps}
>
  {@render children?.()}
</p>
