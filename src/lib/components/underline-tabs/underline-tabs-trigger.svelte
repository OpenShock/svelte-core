<script lang="ts">
  import { Tabs as TabsPrimitive } from 'bits-ui';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { getUnderlineTabsRoot, receive, send } from './underline-tabs-state.svelte.js';

  let {
    ref = $bindable(null),
    value,
    class: className,
    onmouseenter,
    onmouseleave,
    onfocus,
    onblur,
    children,
    ...restProps
  }: TabsPrimitive.TriggerProps = $props();

  const root = getUnderlineTabsRoot();
</script>

<div class="relative h-full">
  <TabsPrimitive.Trigger
    bind:ref
    {value}
    data-slot="underline-tabs-trigger"
    class={cn(
      "relative z-2 inline-flex h-[calc(100%-3px)] flex-1 items-center justify-center gap-1.5 px-3 py-1 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-foreground dark:data-[state=active]:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      root.isHovered && root.hoveredTab === value && 'data-[state=inactive]:text-foreground!',
      className
    )}
    onmouseenter={(e) => {
      root.enter(value);
      onmouseenter?.(e);
    }}
    onmouseleave={(e) => {
      root.leave(value);
      onmouseleave?.(e);
    }}
    onfocus={(e) => {
      root.enter(value);
      onfocus?.(e);
    }}
    onblur={(e) => {
      root.leave(value);
      onblur?.(e);
    }}
    {...restProps}
  >
    {@render children?.()}
  </TabsPrimitive.Trigger>
  {#if root.hoveredTab === value}
    <div
      class={cn(
        'absolute top-0 z-1 h-[calc(100%-3px)] w-full rounded-md bg-accent opacity-0 transition-opacity duration-300',
        root.isHovered && 'opacity-100'
      )}
      in:receive={root.slide('hover', 300)}
      out:send={root.slide('hover', 300)}
    ></div>
  {/if}
  {#if root.value() === value}
    <div
      class="absolute bottom-0 z-1 h-0.5 w-full bg-primary"
      in:receive={root.slide('active', 200)}
      out:send={root.slide('active', 200)}
    ></div>
  {/if}
</div>
