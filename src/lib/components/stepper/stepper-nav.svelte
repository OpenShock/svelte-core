<script lang="ts">
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { getStepperRootContext } from './stepper-state.svelte.js';
  import type { StepperNavProps } from './types.js';

  let { class: className, children, ...restProps }: StepperNavProps = $props();

  const root = getStepperRootContext();
</script>

<div
  role="tablist"
  aria-orientation={root.orientation}
  class={cn(
    'flex items-center gap-2',
    root.orientation === 'vertical'
      ? 'flex-col'
      : 'relative max-w-full overflow-x-auto overflow-y-hidden max-sm:no-scrollbar max-sm:gap-1',
    className
  )}
  {...restProps}
>
  {@render children?.()}
</div>
