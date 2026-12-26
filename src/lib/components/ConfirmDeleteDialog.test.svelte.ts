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
  });
  const app = mount(ConfirmDeleteDialog, { target: document.body, props });
  onTestFinished(() => unmount(app));
  flushSync();

  const action = () =>
    [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Delete it')!;

  return {
    props,
    requests,
    action,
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
