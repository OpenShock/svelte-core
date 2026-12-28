import { flushSync, mount, unmount } from 'svelte';
import { expect, it, onTestFinished } from 'vitest';
import DialogManager from './dialog-manager.svelte';
import { dialog } from './dialog-store.svelte';

it('opens and resolves a confirm dialog without Promise.withResolvers', async () => {
  const original = Object.getOwnPropertyDescriptor(Promise, 'withResolvers');
  Reflect.deleteProperty(Promise, 'withResolvers');
  const app = mount(DialogManager, { target: document.body });
  onTestFinished(async () => {
    await unmount(app);
    if (original) Object.defineProperty(Promise, 'withResolvers', original);
  });

  const result = dialog.confirm({ title: 'Forget?', data: 7, confirmButtonText: 'Forget' });
  flushSync();

  const buttons = [...document.querySelectorAll('button')];
  buttons.find((b) => b.textContent?.trim() === 'Forget')!.click();

  await expect(result).resolves.toEqual({ confirmed: true, data: 7 });
});
