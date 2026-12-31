import { createContext } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';
import { crossfade } from 'svelte/transition';

/** Lets the hover background and the active line slide from one tab to the next. */
export const [send, receive] = crossfade({});

export class UnderlineTabsRootState {
  /** The tab with the hover background. Kept after leaving it, so that it can fade out there. */
  hoveredTab = $state<string | null>(null);
  isHovered = $state(false);

  constructor(
    readonly id: string,
    readonly value: () => string
  ) {
    this.hoveredTab = value();
  }

  enter(tab: string) {
    this.isHovered = true;
    this.hoveredTab = tab;
  }

  leave(tab: string) {
    if (this.hoveredTab === tab) this.isHovered = false;
  }

  /** Options for `send` and `receive`. */
  slide(part: 'hover' | 'active', duration: number) {
    return { key: `${this.id}-${part}`, duration: prefersReducedMotion.current ? 0 : duration };
  }
}

const [getRoot, setRoot] = createContext<UnderlineTabsRootState>();

export { getRoot as getUnderlineTabsRoot, setRoot as setUnderlineTabsRoot };
