<script lang="ts">
  import {
    Stepper,
    StepperIndicator,
    StepperItem,
    StepperNav,
    StepperNext,
    StepperPrevious,
    StepperTrigger,
  } from './index.js';

  interface Props {
    items: { id: string; step: number }[];
    value: number;
  }

  let { items, value = $bindable() }: Props = $props();
</script>

<Stepper bind:value>
  <StepperNav>
    {#each items as item (item.id)}
      <StepperItem step={item.step}>
        <StepperTrigger data-testid={item.id}><StepperIndicator /></StepperTrigger>
      </StepperItem>
    {/each}
  </StepperNav>
  <StepperPrevious data-testid="previous" />
  <StepperNext data-testid="next" />
</Stepper>
