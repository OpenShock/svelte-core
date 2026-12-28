import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import { describe, expect, it, onTestFinished } from 'vitest';
import ConfirmDeleteDialog from './ConfirmDeleteDialog.svelte';

function setup() {
  const requests: { resolve: () => void; reject: (error: Error) => void }[] = [];
  const props = $state({
    open: true,
    title: 'Delete item',
    description: createRawSnippet(() => ({ render: () => '<span>Sure?</span>' })),
    actionLabel: 'Delete it',
    onConfirm: () =>
      new Promise<void>((resolve, reject) => {
        requests.push({ resolve, reject });
      }),
    openingKey: 'first' as string | undefined,
  });
  const app = mount(ConfirmDeleteDialog, { target: document.body, props });
  let mounted = true;
  const destroy = () => {
    if (!mounted) return;
    mounted = false;
    unmount(app);
    flushSync();
  };
  onTestFinished(destroy);
  flushSync();

  const action = () =>
    [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Delete it')!;

  return {
    props,
    requests,
    action,
    destroy,
    confirm() {
      action().click();
      flushSync();
    },
    setOpen(open: boolean) {
      props.open = open;
      flushSync();
    },
    async dismiss() {
      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
      document.querySelector('[role="dialog"]')!.dispatchEvent(event);
      document.querySelector<HTMLElement>('[data-slot="dialog-close"]')?.click();
      await new Promise((r) => setTimeout(r, 50));
      flushSync();
    },
    async settle() {
      await new Promise((r) => setTimeout(r));
      await tick();
    },
  };
}

describe('ConfirmDeleteDialog', () => {
  it('can be dismissed while idle', async () => {
    const { props, dismiss } = setup();
    await dismiss();
    expect(props.open).toBe(false);
  });

  it('cannot be dismissed while pending, and closes when the request resolves', async () => {
    const { props, requests, confirm, dismiss, settle } = setup();
    confirm();
    await dismiss();
    expect(props.open).toBe(true);

    requests[0].resolve();
    await settle();
    expect(props.open).toBe(false);
  });

  it('hides the close button while pending', () => {
    const { confirm } = setup();
    const closeButton = () => document.querySelector('[data-slot="dialog-close"]');
    expect(closeButton()).not.toBeNull();

    confirm();
    expect(closeButton()).toBeNull();
  });

  it('starts a new opening when the key changes in the same tick', async () => {
    const { props, requests, action, confirm, settle } = setup();
    confirm();

    props.open = false;
    props.openingKey = 'second';
    props.open = true;
    flushSync();
    expect(action().disabled).toBe(false);

    requests[0].resolve();
    await settle();
    expect(props.open).toBe(true);
  });

  it('still closes `open` when the delete unmounts the dialog', async () => {
    const { props, requests, confirm, destroy, settle } = setup();
    confirm();
    destroy();

    requests[0].resolve();
    await settle();
    expect(props.open).toBe(false);
  });

  it('stays pending and then closes when the deleted item is cleared', async () => {
    const { props, requests, action, confirm, settle } = setup();
    confirm();

    props.openingKey = undefined;
    flushSync();
    expect(action().disabled).toBe(true);

    // Such as an optimistic removal being rolled back.
    props.openingKey = 'first';
    flushSync();
    expect(action().disabled).toBe(true);

    props.openingKey = undefined;
    requests[0].resolve();
    await settle();
    expect(props.open).toBe(false);
  });

  it('keeps a reopened dialog open and usable when an earlier request resolves', async () => {
    const { props, requests, action, confirm, setOpen, settle } = setup();
    confirm();
    setOpen(false);
    setOpen(true);
    expect(action().disabled).toBe(false);

    confirm();
    expect(requests).toHaveLength(2);

    requests[0].resolve();
    await settle();
    expect(props.open).toBe(true);
    expect(action().disabled).toBe(true);

    requests[1].resolve();
    await settle();
    expect(props.open).toBe(false);
  });
});
