import { getContext, setContext } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';
import type { StepperOrientation, StepperStepState } from './types.js';

const STEPPER_ROOT_KEY = Symbol('stepper-root');
const STEPPER_ITEM_KEY = Symbol('stepper-item');

// --- Root State ---

/**
 * Props are read through getters so the state always reflects the latest
 * component props (pass `{ get orientation() { return orientation; } }`).
 */
export interface StepperRootStateProps {
  value: { get current(): number; set current(v: number) };
  readonly orientation: StepperOrientation;
  readonly linear: boolean;
}

export class StepperRootState {
  #props: StepperRootStateProps;
  #items = new SvelteSet<StepperItemState>();

  constructor(props: StepperRootStateProps) {
    this.#props = props;
  }

  get value(): StepperRootStateProps['value'] {
    return this.#props.value;
  }

  get orientation(): StepperOrientation {
    return this.#props.orientation;
  }

  get linear(): boolean {
    return this.#props.linear;
  }

  /** Highest step number among the mounted items. */
  get totalSteps(): number {
    let total = 0;
    for (const item of this.#items) total = Math.max(total, item.step);
    return total;
  }

  /** Adds a mounted item. Returns a function that removes it again. */
  registerItem(item: StepperItemState): () => void {
    this.#items.add(item);
    return () => this.#items.delete(item);
  }

  get isFirstStep(): boolean {
    return this.value.current === 1;
  }

  get isLastStep(): boolean {
    // `>=` covers a current step whose item was removed; no items means not mounted yet.
    const total = this.totalSteps;
    return total > 0 && this.value.current >= total;
  }

  goToStep(step: number): void {
    if (step < 1 || step > this.totalSteps) return;
    this.value.current = step;
  }

  nextStep(): void {
    if (!this.isLastStep) {
      this.value.current = this.value.current + 1;
    }
  }

  prevStep(): void {
    if (!this.isFirstStep) {
      this.value.current = this.value.current - 1;
    }
  }
}

// --- Item State ---

/** Read through getters so the state tracks the latest item props. */
export interface StepperItemStateProps {
  readonly step: number;
  readonly disabled: boolean;
  readonly completed: boolean;
}

export class StepperItemState {
  root: StepperRootState;
  #props: StepperItemStateProps;

  constructor(root: StepperRootState, props: StepperItemStateProps) {
    this.root = root;
    this.#props = props;
  }

  get step(): number {
    return this.#props.step;
  }

  get disabled(): boolean {
    return this.#props.disabled;
  }

  get completed(): boolean {
    return this.#props.completed;
  }

  get isActive(): boolean {
    return this.root.value.current === this.step;
  }

  get state(): StepperStepState {
    if (this.isActive) return 'active';
    if (this.completed || this.root.value.current > this.step) return 'completed';
    return 'inactive';
  }
}

// --- Context Helpers ---

export function setStepperRootContext(state: StepperRootState): void {
  setContext(STEPPER_ROOT_KEY, state);
}

export function getStepperRootContext(): StepperRootState {
  return getContext<StepperRootState>(STEPPER_ROOT_KEY);
}

export function setStepperItemContext(state: StepperItemState): void {
  setContext(STEPPER_ITEM_KEY, state);
}

export function getStepperItemContext(): StepperItemState {
  return getContext<StepperItemState>(STEPPER_ITEM_KEY);
}
