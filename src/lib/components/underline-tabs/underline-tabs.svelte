<script lang="ts">
  import { Tabs as TabsPrimitive } from 'bits-ui';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { setUnderlineTabsRoot, UnderlineTabsRootState } from './underline-tabs-state.svelte.js';

  const uid = $props.id();

  let {
    ref = $bindable(null),
    value = $bindable(''),
    class: className,
    ...restProps
  }: Omit<TabsPrimitive.RootProps, 'orientation'> = $props();

  setUnderlineTabsRoot(new UnderlineTabsRootState(uid, () => value));
</script>

<TabsPrimitive.Root
  bind:ref
  bind:value
  orientation="horizontal"
  data-slot="underline-tabs"
  class={cn('flex flex-col gap-2', className)}
  {...restProps}
/>
