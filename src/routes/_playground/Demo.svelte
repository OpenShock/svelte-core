<script lang="ts">
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import type { Snippet } from 'svelte';

  let {
    title,
    description,
    id,
    class: className,
    children,
  }: {
    title: string;
    description?: string;
    /** Anchor id; defaults to a slug of the title. */
    id?: string;
    class?: string;
    children: Snippet;
  } = $props();

  let anchor = $derived(id ?? title.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
</script>

<section id={anchor} class="scroll-mt-20 space-y-3">
  <div>
    <h2 class="text-lg font-semibold">
      <a href="#{anchor}" class="hover:underline">{title}</a>
    </h2>
    {#if description}
      <p class="text-sm text-muted-foreground">{description}</p>
    {/if}
  </div>
  <div
    class={cn(
      'flex flex-wrap items-start gap-4 rounded-lg border bg-card p-3 sm:p-6 [&.flex-col]:flex-nowrap',
      className
    )}
  >
    {@render children()}
  </div>
</section>
