<!--
  @component
  Decorative dot-grid background with a pointer-following spotlight.

  Layout: the grid is `absolute inset-0`, so place it inside a positioned parent
  (e.g. `relative overflow-hidden`). Content that should sit above it needs its
  own positioning (e.g. `relative`).

  Pointer tracking: by default the grid listens for `pointermove` on its parent
  element itself, so no wiring is needed. Set `trackPointer={false}` to opt out
  and drive it manually via the exported `handlePointerMove(event)` (kept for
  back-compat; calling it while auto-tracking is harmless).

  Colours: dots default to `currentColor` at low opacity, so they follow the
  surrounding text colour and work in light and dark themes. Override with
  `color` / `spotlightColor` (any CSS colour, e.g. `var(--color-primary)`).

  @example
  ```svelte
  <section class="relative overflow-hidden">
    <DotGrid />
    <h1 class="relative">Hello</h1>
  </section>
  ```
-->
<script lang="ts">
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';

  interface Props {
    /** Dot colour. Defaults to the inherited text colour at 10% opacity. */
    color?: string;
    /** Colour of the dots revealed under the pointer spotlight. */
    spotlightColor?: string;
    /** Listen for pointer movement on the parent element automatically. */
    trackPointer?: boolean;
    class?: string;
  }

  let {
    color = 'color-mix(in oklab, currentColor 10%, transparent)',
    spotlightColor = 'rgba(225, 74, 109, 0.9)',
    trackPointer = true,
    class: className,
  }: Props = $props();

  let mouseX = $state(-9999);
  let mouseY = $state(-9999);
  let rafPending = false;
  let containerEl: HTMLDivElement | undefined = $state();

  export function handlePointerMove(e: PointerEvent) {
    if (rafPending) return;
    rafPending = true;
    const { clientX, clientY } = e;
    requestAnimationFrame(() => {
      const rect = containerEl?.getBoundingClientRect();
      mouseX = rect ? clientX - rect.left : clientX;
      mouseY = rect ? clientY - rect.top : clientY;
      rafPending = false;
    });
  }

  function handlePointerLeave() {
    mouseX = -9999;
    mouseY = -9999;
  }

  $effect(() => {
    if (!trackPointer) return;
    const parent = containerEl?.parentElement;
    if (!parent) return;
    parent.addEventListener('pointermove', handlePointerMove, { passive: true });
    parent.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      parent.removeEventListener('pointermove', handlePointerMove);
      parent.removeEventListener('pointerleave', handlePointerLeave);
    };
  });
</script>

<div
  bind:this={containerEl}
  class={cn('pointer-events-none absolute inset-0', className)}
  style:--dot-color={color}
  style:--dot-spotlight-color={spotlightColor}
>
  <div class="bg-grid absolute inset-0" aria-hidden="true"></div>
  <div
    class="bg-grid-spotlight absolute inset-0"
    style:--mouse-x="{mouseX}px"
    style:--mouse-y="{mouseY}px"
    aria-hidden="true"
  ></div>
</div>

<style>
  .bg-grid {
    background-image: radial-gradient(circle, var(--dot-color) 1px, transparent 1px);
    background-size: 28px 28px;
    background-position: center center;
  }

  .bg-grid-spotlight {
    background-image: radial-gradient(circle, var(--dot-spotlight-color) 1px, transparent 1px);
    background-size: 28px 28px;
    background-position: center center;
    mask-image: radial-gradient(
      circle 220px at var(--mouse-x, -9999px) var(--mouse-y, -9999px),
      black 0%,
      transparent 75%
    );
    -webkit-mask-image: radial-gradient(
      circle 220px at var(--mouse-x, -9999px) var(--mouse-y, -9999px),
      black 0%,
      transparent 75%
    );
  }
</style>
