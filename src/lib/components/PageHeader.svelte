<script lang="ts">
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import type { Snippet } from 'svelte';

  let {
    title,
    subtitle,
    children,
    class: className,
  }: {
    title: string;
    subtitle?: string;
    children?: Snippet;
    class?: string;
  } = $props();
</script>

<div class={cn('mb-4 w-full', className)}>
  <div class="flex w-full flex-wrap items-center gap-x-2 gap-y-1">
    <h1 class="min-w-0 text-2xl font-bold wrap-break-word sm:text-3xl">
      {title}
    </h1>
    {#if children}
      <div class="ml-auto flex flex-wrap items-center justify-end gap-1">
        {@render children()}
      </div>
    {/if}
  </div>

  {#if subtitle}
    <p class="mt-1 text-muted-foreground">{subtitle}</p>
  {/if}
</div>
