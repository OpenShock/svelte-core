<script lang="ts">
  import { m } from '@openshock/svelte-core/paraglide/messages.js';
  import { Button } from '@openshock/svelte-core/components/ui/button/index.js';
  import * as Dialog from '@openshock/svelte-core/components/ui/dialog/index.js';
  import { Spinner } from '@openshock/svelte-core/components/ui/spinner/index.js';
  import type { Snippet } from 'svelte';

  interface Props {
    open: boolean;
    title: string;
    description: Snippet;
    /** Button label. Defaults to the localized "Delete". */
    actionLabel?: string;
    cancelLabel?: string;
    /**
     * Return the request's promise. The dialog awaits it, blocks repeat
     * confirms and dismissal while it is in flight, and closes itself once it
     * resolves. If the caller closes the dialog first, the result no longer
     * affects it.
     * Handle errors inside it; a rejection is only logged.
     */
    onConfirm: () => void | Promise<unknown>;
    /** Optional extra content between the header and the action row. */
    children?: Snippet;
  }

  let {
    open = $bindable(),
    title,
    description,
    actionLabel = m.common_delete(),
    cancelLabel = m.common_cancel(),
    onConfirm,
    children,
  }: Props = $props();

  let pending = $state(false);
  // Identifies the current opening, so a request that outlives it cannot close
  // or unblock a later one.
  let generation = 0;

  $effect(() => {
    if (open) return;
    generation++;
    pending = false;
  });

  function handleOpenChange(next: boolean) {
    if (!next && pending) return;
    open = next;
  }

  async function handleConfirm() {
    if (pending) return;
    pending = true;
    const current = generation;
    try {
      await onConfirm();
      if (current === generation) open = false;
    } catch (error) {
      console.error(error);
    } finally {
      if (current === generation) pending = false;
    }
  }
</script>

<Dialog.Root bind:open={() => open, handleOpenChange}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{title}</Dialog.Title>
      <Dialog.Description>{@render description()}</Dialog.Description>
    </Dialog.Header>
    {@render children?.()}
    <Dialog.Footer>
      <Button variant="outline" disabled={pending} onclick={() => (open = false)}>
        {cancelLabel}
      </Button>
      <Button variant="destructive" disabled={pending} onclick={handleConfirm}>
        {#if pending}<Spinner />{/if}
        {actionLabel}
      </Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
