<script lang="ts">
  import './layout.css';

  import { page } from '$app/state';
  import LightSwitch from '@openshock/svelte-core/components/LightSwitch.svelte';
  import { DialogManager } from '@openshock/svelte-core/components/dialog-manager/index.js';
  import { Separator } from '@openshock/svelte-core/components/ui/separator/index.js';
  import * as Sidebar from '@openshock/svelte-core/components/ui/sidebar/index.js';
  import { Toaster } from '@openshock/svelte-core/components/ui/sonner/index.js';
  import * as Tooltip from '@openshock/svelte-core/components/ui/tooltip/index.js';
  import { initializeColorScheme } from '@openshock/svelte-core/state/color-scheme-state.svelte.js';
  import { onMount } from 'svelte';
  import { nav } from './_playground/nav';

  const { children } = $props();

  onMount(initializeColorScheme);

  let current = $derived(nav.find((item) => page.url.pathname.startsWith(item.href)));
</script>

<Toaster />
<DialogManager />

<Tooltip.Provider>
  <Sidebar.Provider>
    <Sidebar.Root>
      <Sidebar.Header>
        <a href="/" class="px-2 py-1">
          <div class="font-semibold">svelte-core</div>
          <div class="text-xs text-muted-foreground">Component playground</div>
        </a>
      </Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Group>
          <Sidebar.GroupLabel>Showcase</Sidebar.GroupLabel>
          <Sidebar.GroupContent>
            <Sidebar.Menu>
              <Sidebar.MenuItem>
                <Sidebar.MenuButton isActive={page.url.pathname === '/'}>
                  {#snippet child({ props })}
                    <a href="/" {...props}>Overview</a>
                  {/snippet}
                </Sidebar.MenuButton>
              </Sidebar.MenuItem>
              {#each nav as item (item.href)}
                <Sidebar.MenuItem>
                  <Sidebar.MenuButton isActive={current?.href === item.href}>
                    {#snippet child({ props })}
                      <a href={item.href} {...props}>{item.title}</a>
                    {/snippet}
                  </Sidebar.MenuButton>
                </Sidebar.MenuItem>
              {/each}
            </Sidebar.Menu>
          </Sidebar.GroupContent>
        </Sidebar.Group>
      </Sidebar.Content>
      <Sidebar.Rail />
    </Sidebar.Root>

    <Sidebar.Inset>
      <header
        class="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur"
      >
        <Sidebar.Trigger />
        <Separator orientation="vertical" class="h-4!" />
        <span class="text-sm font-medium">{current?.title ?? 'Overview'}</span>
        <div class="ml-auto">
          <LightSwitch />
        </div>
      </header>
      <main class="mx-auto w-full max-w-5xl space-y-10 p-3 sm:p-6">
        {@render children()}
      </main>
    </Sidebar.Inset>
  </Sidebar.Provider>
</Tooltip.Provider>
