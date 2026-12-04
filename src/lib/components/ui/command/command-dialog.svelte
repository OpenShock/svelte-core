<script lang="ts">
  import { m } from '@openshock/svelte-core/paraglide/messages.js';
  import * as Dialog from '@openshock/svelte-core/components/ui/dialog/index.js';
  import { cn, type WithoutChildrenOrChild } from '@openshock/svelte-core/utils/shadcn.js';
  import Command from './command.svelte';
  import type { Command as CommandPrimitive, Dialog as DialogPrimitive } from 'bits-ui';
  import type { Snippet } from 'svelte';

  let {
    open = $bindable(false),
    ref = $bindable(null),
    value = $bindable(''),
    title = m.command_palette_title(),
    description = m.command_palette_description(),
    showCloseButton = false,
    portalProps,
    children,
    class: className,
    onOpenChange,
    onOpenChangeComplete,
    ...restProps
  }: WithoutChildrenOrChild<DialogPrimitive.RootProps> &
    WithoutChildrenOrChild<CommandPrimitive.RootProps> & {
      portalProps?: DialogPrimitive.PortalProps;
      children: Snippet;
      title?: string;
      description?: string;
      showCloseButton?: boolean;
      class?: string;
    } = $props();
</script>

<Dialog.Root bind:open {onOpenChange} {onOpenChangeComplete}>
  <Dialog.Content
    class={cn('top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0', className)}
    {showCloseButton}
    {portalProps}
  >
    <Dialog.Header class="sr-only">
      <Dialog.Title>{title}</Dialog.Title>
      <Dialog.Description>{description}</Dialog.Description>
    </Dialog.Header>
    <Command {...restProps} bind:value bind:ref {children} />
  </Dialog.Content>
</Dialog.Root>
