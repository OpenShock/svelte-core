<script lang="ts">
  import * as Card from '@openshock/svelte-core/components/ui/card/index.js';
  import PageHeader from '@openshock/svelte-core/components/PageHeader.svelte';
  import { nav } from './_playground/nav';
</script>

<PageHeader
  title="@openshock/svelte-core"
  subtitle="Every component, helper and piece of state the shared OpenShock UI ships, consumed by its package name exactly as a downstream app would."
/>

<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {#each nav as item (item.href)}
    <a href={item.href} class="group">
      <Card.Root class="h-full transition-colors group-hover:border-primary">
        <Card.Header>
          <Card.Title>{item.title}</Card.Title>
          <Card.Description>{item.description}</Card.Description>
        </Card.Header>
      </Card.Root>
    </a>
  {/each}
</div>
