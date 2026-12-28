<script lang="ts">
  import { cn, type WithElementRef } from '@openshock/svelte-core/utils/shadcn.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLUListElement>> = $props();
</script>

<ul
  bind:this={ref}
  data-slot="pagination-content"
  class={cn('flex flex-wrap items-center justify-center gap-0.5', className)}
  {...restProps}
>
  {@render children?.()}
</ul>
