<script lang="ts">
  import type { ChildrenFunc } from '@openshock/svelte-core/types/ChildrenFunc.js';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import type { HTMLAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
    children?: ChildrenFunc;
  }

  let { children, class: className, ...restProps }: Props = $props();
</script>

<kbd
  class={cn(
    'inline-flex min-h-[30px] items-center justify-center rounded-md border border-border bg-muted px-1.5 py-1 font-mono text-sm text-foreground shadow-[0px_2px_0px_0px_var(--border)]',
    className
  )}
  {...restProps}
>
  {@render children?.()}
</kbd>
