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
    /**
     * Identifies what is being confirmed, such as the item's id. Changing it
     * starts a new opening; clearing it to `null` or `undefined` does not.
     * Needed only when closing and reopening for another item in the same tick,
     * which `open` alone cannot show.
     */
    openingKey?: unknown;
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
    openingKey,
    children,
  }: Props = $props();

  let pending = $state(false);
  // Identifies the current opening, so a request that outlives it cannot close
  // or unblock a later one.
  let generation = 0;

  // Memoized, so the effect below only reruns when one of them actually changes.
  const isOpen = $derived(open);
  const key = $derived(openingKey);

  function startOpening() {
    generation++;
    pending = false;
  }

  $effect(() => {
    void isOpen;
    startOpening();
  });

  // A delete often clears the item it was for, which must not count as another one.
  let lastKey: unknown;
  $effect(() => {
    if (key == null || key === lastKey) return;
    lastKey = key;
    startOpening();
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
  <Dialog.Content showCloseButton={!pending}>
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
