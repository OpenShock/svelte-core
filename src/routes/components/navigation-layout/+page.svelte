<script lang="ts">
  import {
    Activity,
    Bell,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    House,
    KeyRound,
    MoreHorizontal,
    Plus,
    Radio,
    RefreshCw,
    Settings,
    Share2,
    Slash,
    Users,
    Wifi,
    Zap,
  } from '@lucide/svelte';
  import { toast } from 'svelte-sonner';
  import Container from '@openshock/svelte-core/components/Container.svelte';
  import DotGrid from '@openshock/svelte-core/components/DotGrid.svelte';
  import PageError from '@openshock/svelte-core/components/PageError.svelte';
  import PageHeader from '@openshock/svelte-core/components/PageHeader.svelte';
  import PageLoading from '@openshock/svelte-core/components/PageLoading.svelte';
  import {
    BasicTags,
    OpenGraphTags,
    TwitterAppTags,
    TwitterPlayerTags,
    TwitterSummaryTags,
  } from '@openshock/svelte-core/components/metadata/index.js';
  import * as Stepper from '@openshock/svelte-core/components/stepper/index.js';
  import * as UnderlineTabs from '@openshock/svelte-core/components/underline-tabs/index.js';
  import {
    ChromeLogo,
    CloudflareLogo,
    DiscordLogo,
    EdgeLogo,
    GithubIcon,
    GoogleLogo,
    OperaLogo,
    XLogo,
  } from '@openshock/svelte-core/components/svg/index.js';
  import { Badge } from '@openshock/svelte-core/components/ui/badge/index.js';
  import * as Breadcrumb from '@openshock/svelte-core/components/ui/breadcrumb/index.js';
  import { Button } from '@openshock/svelte-core/components/ui/button/index.js';
  import * as DropdownMenu from '@openshock/svelte-core/components/ui/dropdown-menu/index.js';
  import { Label } from '@openshock/svelte-core/components/ui/label/index.js';
  import * as Pagination from '@openshock/svelte-core/components/ui/pagination/index.js';
  import * as Sidebar from '@openshock/svelte-core/components/ui/sidebar/index.js';
  import { Switch } from '@openshock/svelte-core/components/ui/switch/index.js';
  import * as Tabs from '@openshock/svelte-core/components/ui/tabs/index.js';
  import Demo from '../../_playground/Demo.svelte';

  // --- Pagination ---
  const totalShockers = 137;
  const perPage = 10;
  let page = $state(1);
  let compactPage = $state(4);
  let firstItem = $derived((page - 1) * perPage + 1);
  let lastItem = $derived(Math.min(page * perPage, totalShockers));

  // --- Tabs ---
  let tab = $state('overview');
  let verticalTab = $state('general');

  // --- Stepper ---
  const setupSteps = [
    { title: 'Account', description: 'Sign in or register' },
    { title: 'Hub', description: 'Pair your ESP32 hub' },
    { title: 'Shockers', description: 'Add RF shockers' },
    { title: 'Done', description: 'Start controlling' },
  ];
  let step = $state(1);
  let orientation = $state<'horizontal' | 'vertical'>('horizontal');
  let linear = $state(false);
  let iconStep = $state(2);
  let rfDisabled = $state(true);
  let accountCompleted = $state(true);

  // --- Sidebar ---
  let sidebarLoading = $state(false);
  let activeSidebarItem = $state('hubs');

  // --- Page states ---
  let retries = $state(0);

  // --- Logos ---
  const logos = [
    { name: 'ChromeLogo', component: ChromeLogo },
    { name: 'CloudflareLogo', component: CloudflareLogo },
    { name: 'DiscordLogo', component: DiscordLogo },
    { name: 'EdgeLogo', component: EdgeLogo },
    { name: 'GithubIcon', component: GithubIcon },
    { name: 'GoogleLogo', component: GoogleLogo },
    { name: 'OperaLogo', component: OperaLogo },
    { name: 'XLogo', component: XLogo },
  ];

  // --- Metadata ---
  type TwitterCard = 'summary' | 'player' | 'app';
  let twitterCard = $state<TwitterCard>('summary');
  let headTags = $state<{ key: string; content: string }[]>([]);
  let documentTitle = $state('');

  const basicProps = {
    title: 'Navigation & layout · svelte-core',
    description: 'Breadcrumbs, pagination, tabs, stepper and page scaffolding.',
  };
  const ogProps = {
    type: 'website' as const,
    title: 'OpenShock',
    url: 'https://openshock.app',
    siteName: 'OpenShock',
    description: 'Control your shockers from anywhere.',
    metaLocale: 'en_US',
    locales: ['de_DE', 'nb_NO'],
    image: {
      src: 'https://openshock.app/og.png',
      type: 'image/png',
      width: 1200,
      height: 630,
      alt: 'OpenShock logo',
    },
  };
  const summaryProps = {
    type: 'summary_large_image' as const,
    title: 'OpenShock',
    description: 'Control your shockers from anywhere.',
    site: '@OpenShockORG',
    creator: 123456789,
    image: { src: 'https://openshock.app/og.png', alt: 'OpenShock logo' },
  };
  const playerProps = {
    site: '@OpenShockORG',
    title: 'OpenShock demo',
    player: {
      type: 'iframe' as const,
      src: 'https://openshock.app/embed',
      width: 640,
      height: 360,
    },
  };
  const appProps = {
    site: '@OpenShockORG',
    googleplay: { id: 'app.openshock', name: 'OpenShock', url: 'openshock://' },
  };

  function readHead() {
    documentTitle = document.title;
    headTags = Array.from(
      document.head.querySelectorAll(
        'meta[property^="og:"], meta[name^="twitter:"], meta[name="description"]'
      )
    ).map((el) => ({
      key: el.getAttribute('property') ?? el.getAttribute('name') ?? '?',
      content: el.getAttribute('content') ?? '',
    }));
  }
</script>

<PageHeader
  title="Navigation & layout"
  subtitle="Breadcrumbs, pagination, tabs, the stepper, the sidebar, page scaffolding, brand logos and head metadata."
/>

<!-- Breadcrumb -->
<Demo
  title="Breadcrumb"
  description="Links, current page, collapsed ellipsis, a dropdown for hidden levels and custom separators."
  class="flex-col items-start"
>
  <Breadcrumb.Root>
    <Breadcrumb.List>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#breadcrumb">Home</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#breadcrumb">Hubs</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Page>Living room hub</Breadcrumb.Page>
      </Breadcrumb.Item>
    </Breadcrumb.List>
  </Breadcrumb.Root>

  <Breadcrumb.Root>
    <Breadcrumb.List>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#breadcrumb">Home</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Ellipsis />
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#breadcrumb">Shockers</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Page>Petrainer #2</Breadcrumb.Page>
      </Breadcrumb.Item>
    </Breadcrumb.List>
  </Breadcrumb.Root>

  <Breadcrumb.Root>
    <Breadcrumb.List>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#breadcrumb">
          <House class="size-4" />
        </Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger class="flex items-center gap-1 hover:text-foreground">
            <Breadcrumb.Ellipsis />
            <ChevronDown class="size-3.5" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="start">
            <DropdownMenu.Item onSelect={() => toast('Navigate to Settings')}>
              Settings
            </DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => toast('Navigate to API tokens')}>
              API tokens
            </DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => toast('Navigate to Sessions')}>
              Sessions
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Page>Token “Home Assistant”</Breadcrumb.Page>
      </Breadcrumb.Item>
    </Breadcrumb.List>
  </Breadcrumb.Root>

  <Breadcrumb.Root>
    <Breadcrumb.List>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#breadcrumb">Shares</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator><Slash /></Breadcrumb.Separator>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#breadcrumb">Public links</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator class="font-mono text-xs">/</Breadcrumb.Separator>
      <Breadcrumb.Item>
        <Breadcrumb.Link href="#breadcrumb">
          {#snippet child({ props })}
            <a
              {...props}
              class="{props.class} underline"
              onclick={() => toast('Link rendered via child')}
            >
              Weekend session
            </a>
          {/snippet}
        </Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator><span>•</span></Breadcrumb.Separator>
      <Breadcrumb.Item>
        <Breadcrumb.Page>Edit</Breadcrumb.Page>
      </Breadcrumb.Item>
    </Breadcrumb.List>
  </Breadcrumb.Root>
</Demo>

<!-- Pagination -->
<Demo
  title="Pagination"
  description="Bits UI pagination with bound page; uses PrevButton/NextButton (new) and Previous/Next (legacy)."
  class="flex-col items-stretch"
>
  <div class="space-y-2">
    <p class="text-sm text-muted-foreground">
      Showing shockers {firstItem}–{lastItem} of {totalShockers} · page <strong>{page}</strong>
    </p>
    <Pagination.Root count={totalShockers} {perPage} bind:page>
      {#snippet children({ pages, currentPage })}
        <Pagination.Content>
          <Pagination.Item>
            <Pagination.PrevButton />
          </Pagination.Item>
          {#each pages as p (p.key)}
            {#if p.type === 'ellipsis'}
              <Pagination.Item>
                <Pagination.Ellipsis />
              </Pagination.Item>
            {:else}
              <Pagination.Item>
                <Pagination.Link page={p} isActive={currentPage === p.value} />
              </Pagination.Item>
            {/if}
          {/each}
          <Pagination.Item>
            <Pagination.NextButton />
          </Pagination.Item>
        </Pagination.Content>
      {/snippet}
    </Pagination.Root>
    <div class="flex justify-center gap-2">
      <Button size="sm" variant="outline" onclick={() => (page = 1)}>First</Button>
      <Button
        size="sm"
        variant="outline"
        onclick={() => (page = Math.ceil(totalShockers / perPage))}
      >
        Last
      </Button>
    </div>
  </div>

  <div class="space-y-2">
    <p class="text-sm text-muted-foreground">
      Legacy Previous/Next, siblingCount=2, custom children and small links · page {compactPage}
    </p>
    <Pagination.Root count={200} perPage={10} siblingCount={2} bind:page={compactPage}>
      {#snippet children({ pages, currentPage })}
        <Pagination.Content>
          <Pagination.Item>
            <Pagination.Previous />
          </Pagination.Item>
          {#each pages as p (p.key)}
            {#if p.type === 'ellipsis'}
              <Pagination.Item>
                <Pagination.Ellipsis />
              </Pagination.Item>
            {:else}
              <Pagination.Item>
                <Pagination.Link page={p} size="icon-sm" isActive={currentPage === p.value}>
                  {p.value}
                </Pagination.Link>
              </Pagination.Item>
            {/if}
          {/each}
          <Pagination.Item>
            <Pagination.Next />
          </Pagination.Item>
        </Pagination.Content>
      {/snippet}
    </Pagination.Root>
  </div>

  <div class="space-y-2">
    <p class="text-sm text-muted-foreground">Icon-only buttons via children</p>
    <Pagination.Root count={30} perPage={10}>
      {#snippet children({ pages, currentPage })}
        <Pagination.Content>
          <Pagination.Item>
            <Pagination.PrevButton class="px-2!">
              <ChevronLeft class="size-4" />
            </Pagination.PrevButton>
          </Pagination.Item>
          {#each pages as p (p.key)}
            {#if p.type === 'page'}
              <Pagination.Item>
                <Pagination.Link page={p} isActive={currentPage === p.value} />
              </Pagination.Item>
            {/if}
          {/each}
          <Pagination.Item>
            <Pagination.NextButton class="px-2!">
              <ChevronRight class="size-4" />
            </Pagination.NextButton>
          </Pagination.Item>
        </Pagination.Content>
      {/snippet}
    </Pagination.Root>
  </div>
</Demo>

<!-- Tabs -->
<Demo
  title="Tabs"
  description="Default and line list variants, icons, disabled triggers and vertical orientation."
  class="flex-col items-stretch"
>
  <Tabs.Root bind:value={tab}>
    <Tabs.List>
      <Tabs.Trigger value="overview"><Activity />Overview</Tabs.Trigger>
      <Tabs.Trigger value="shockers"><Zap />Shockers</Tabs.Trigger>
      <Tabs.Trigger value="shares"><Share2 />Shares</Tabs.Trigger>
      <Tabs.Trigger value="logs" disabled>Logs</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="overview" class="rounded-md border p-4">
      3 hubs online, 7 shockers paired.
    </Tabs.Content>
    <Tabs.Content value="shockers" class="rounded-md border p-4">
      Petrainer #1, Petrainer #2, CaiXianlin…
    </Tabs.Content>
    <Tabs.Content value="shares" class="rounded-md border p-4">
      2 share links and 4 user shares.
    </Tabs.Content>
  </Tabs.Root>
  <p class="text-sm text-muted-foreground">Bound value: <code>{tab}</code></p>

  <Tabs.Root bind:value={tab}>
    <Tabs.List variant="line">
      <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
      <Tabs.Trigger value="shockers">Shockers</Tabs.Trigger>
      <Tabs.Trigger value="shares">Shares</Tabs.Trigger>
      <Tabs.Trigger value="logs" disabled>Logs</Tabs.Trigger>
    </Tabs.List>
  </Tabs.Root>

  <Tabs.Root bind:value={verticalTab} orientation="vertical">
    <Tabs.List>
      <Tabs.Trigger value="general"><Settings />General</Tabs.Trigger>
      <Tabs.Trigger value="security"><KeyRound />Security</Tabs.Trigger>
      <Tabs.Trigger value="notifications"><Bell />Notifications</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="general" class="rounded-md border p-4">
      Display name, language and theme.
    </Tabs.Content>
    <Tabs.Content value="security" class="rounded-md border p-4">
      Password, sessions and API tokens.
    </Tabs.Content>
    <Tabs.Content value="notifications" class="rounded-md border p-4">
      Email and push preferences.
    </Tabs.Content>
  </Tabs.Root>

  <Tabs.Root value="a" orientation="vertical">
    <Tabs.List variant="line">
      <Tabs.Trigger value="a">Line, vertical</Tabs.Trigger>
      <Tabs.Trigger value="b">Second</Tabs.Trigger>
    </Tabs.List>
  </Tabs.Root>
</Demo>

<!-- Underline tabs -->
<Demo
  title="UnderlineTabs"
  description="Root (bindable value), List, Trigger and Content. The line slides to the active tab."
  class="flex-col items-stretch"
>
  <UnderlineTabs.Root bind:value={tab}>
    <UnderlineTabs.List>
      <UnderlineTabs.Trigger value="overview">Overview</UnderlineTabs.Trigger>
      <UnderlineTabs.Trigger value="shockers">Shockers</UnderlineTabs.Trigger>
      <UnderlineTabs.Trigger value="shares">Shares</UnderlineTabs.Trigger>
      <UnderlineTabs.Trigger value="logs" disabled>Logs</UnderlineTabs.Trigger>
    </UnderlineTabs.List>
    <UnderlineTabs.Content value="overview">3 hubs online.</UnderlineTabs.Content>
    <UnderlineTabs.Content value="shockers">Petrainer #1, Petrainer #2.</UnderlineTabs.Content>
    <UnderlineTabs.Content value="shares">2 share links.</UnderlineTabs.Content>
  </UnderlineTabs.Root>
</Demo>

<!-- Stepper -->
<Demo
  title="Stepper"
  description="Root (bindable value, orientation, linear, onValueChange), Nav, Item (step, completed, disabled), Trigger, Indicator, Title, Description, Separator, Previous and Next."
  class="flex-col items-stretch"
>
  <div class="flex flex-wrap items-center gap-6">
    <div class="flex items-center gap-2">
      <Switch
        id="stepper-vertical"
        checked={orientation === 'vertical'}
        onCheckedChange={(v) => (orientation = v ? 'vertical' : 'horizontal')}
      />
      <Label for="stepper-vertical">Vertical</Label>
    </div>
    <div class="flex items-center gap-2">
      <Switch id="stepper-linear" bind:checked={linear} />
      <Label for="stepper-linear">Linear (can't skip ahead)</Label>
    </div>
    <span class="text-sm text-muted-foreground">Current step: <strong>{step}</strong></span>
  </div>

  <Stepper.Root
    bind:value={step}
    {orientation}
    {linear}
    onValueChange={(v) => toast(`Step ${v}: ${setupSteps[v - 1].title}`)}
    class={orientation === 'vertical' ? 'flex-col sm:flex-row sm:gap-8' : ''}
  >
    <Stepper.Nav class={orientation === 'horizontal' ? 'w-full items-start' : 'items-start'}>
      {#each setupSteps as s, i (s.title)}
        <Stepper.Item
          step={i + 1}
          class={orientation === 'horizontal'
            ? 'flex-1 flex-row items-start'
            : 'flex-col items-start'}
        >
          <Stepper.Trigger class="text-left">
            <Stepper.Indicator />
            <div class="space-y-1">
              <Stepper.Title>{s.title}</Stepper.Title>
              <Stepper.Description>{s.description}</Stepper.Description>
            </div>
          </Stepper.Trigger>
          {#if i < setupSteps.length - 1}
            <Stepper.Separator
              class={orientation === 'horizontal' ? 'mt-4 min-w-2 sm:min-w-6' : 'mx-0 ml-4 min-h-8'}
            />
          {/if}
        </Stepper.Item>
      {/each}
    </Stepper.Nav>

    <div class="flex flex-1 flex-col gap-4">
      <div class="rounded-md border p-4 text-sm">
        {#if step === 1}
          Sign in with your OpenShock account, or create one.
        {:else if step === 2}
          Connect to the hub's captive portal and enter your Wi-Fi credentials.
        {:else if step === 3}
          Select the shocker model and pair it over 433 MHz.
        {:else}
          All set. Your hub is online and ready.
        {/if}
      </div>
      <div class="flex gap-2">
        <Stepper.Previous />
        {#if step === setupSteps.length}
          <Button onclick={() => toast.success('Setup complete')}><Check />Finish</Button>
        {:else}
          <Stepper.Next />
        {/if}
        <Button variant="ghost" onclick={() => (step = 1)}>Reset</Button>
      </div>
    </div>
  </Stepper.Root>

  <div class="border-t pt-4">
    <p class="mb-4 text-sm text-muted-foreground">
      Custom indicator icons, a <code>completed</code> step, a <code>disabled</code> step and custom
      Previous/Next content (step {iconStep}). Both item props update live; disabled and locked
      triggers are real disabled buttons, so they are skipped when tabbing.
    </p>
    <div class="mb-4 flex flex-wrap items-center gap-6">
      <div class="flex items-center gap-2">
        <Switch id="stepper-account-completed" bind:checked={accountCompleted} />
        <Label for="stepper-account-completed">Account completed</Label>
      </div>
      <div class="flex items-center gap-2">
        <Switch id="stepper-rf-disabled" bind:checked={rfDisabled} />
        <Label for="stepper-rf-disabled">RF disabled</Label>
      </div>
    </div>
    <Stepper.Root bind:value={iconStep}>
      <Stepper.Nav class="w-full">
        <Stepper.Item step={1} completed={accountCompleted} class="flex-1">
          <Stepper.Trigger>
            <Stepper.Indicator><Users class="size-4" /></Stepper.Indicator>
            <Stepper.Title>Account</Stepper.Title>
          </Stepper.Trigger>
          <Stepper.Separator />
        </Stepper.Item>
        <Stepper.Item step={2} class="flex-1">
          <Stepper.Trigger>
            <Stepper.Indicator><Wifi class="size-4" /></Stepper.Indicator>
            <Stepper.Title>Wi-Fi</Stepper.Title>
          </Stepper.Trigger>
          <Stepper.Separator />
        </Stepper.Item>
        <Stepper.Item step={3} disabled={rfDisabled} class="flex-1">
          <Stepper.Trigger>
            <Stepper.Indicator><Radio class="size-4" /></Stepper.Indicator>
            <Stepper.Title>RF{rfDisabled ? ' (disabled)' : ''}</Stepper.Title>
          </Stepper.Trigger>
          <Stepper.Separator />
        </Stepper.Item>
        <Stepper.Item step={4}>
          <Stepper.Trigger>
            <Stepper.Indicator><Zap class="size-4" /></Stepper.Indicator>
            <Stepper.Title>Test</Stepper.Title>
          </Stepper.Trigger>
        </Stepper.Item>
      </Stepper.Nav>
      <div class="flex gap-2">
        <Stepper.Previous><ChevronLeft />Previous</Stepper.Previous>
        <Stepper.Next class="gap-1">Continue<ChevronRight /></Stepper.Next>
      </div>
    </Stepper.Root>
  </div>
</Demo>

<!-- Sidebar -->
<Demo
  title="Sidebar"
  description="The playground's own navigation is the full off-canvas Sidebar (Provider, Root, Inset, Trigger, Rail; toggle with Ctrl/Cmd+B). Below, collapsible=&quot;none&quot; renders a contained Root that reuses the page's Provider."
  class="flex-col items-stretch"
>
  <div class="flex items-center gap-2">
    <Switch id="sidebar-loading" bind:checked={sidebarLoading} />
    <Label for="sidebar-loading">Show MenuSkeleton loading state</Label>
  </div>
  <div class="h-[460px] overflow-hidden rounded-md border">
    <Sidebar.Root collapsible="none" class="w-64 border-r">
      <Sidebar.Header>
        <Sidebar.Menu>
          <Sidebar.MenuItem>
            <Sidebar.MenuButton size="lg">
              <div
                class="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground"
              >
                <Zap />
              </div>
              <div class="grid text-left leading-tight">
                <span class="font-semibold">OpenShock</span>
                <span class="text-xs text-muted-foreground">size="lg"</span>
              </div>
            </Sidebar.MenuButton>
          </Sidebar.MenuItem>
        </Sidebar.Menu>
        <Sidebar.Input placeholder="Search…" />
      </Sidebar.Header>
      <Sidebar.Separator />
      <Sidebar.Content>
        <Sidebar.Group>
          <Sidebar.GroupLabel>Devices</Sidebar.GroupLabel>
          <Sidebar.GroupAction title="Add hub" onclick={() => toast('Add hub')}>
            <Plus />
          </Sidebar.GroupAction>
          <Sidebar.GroupContent>
            <Sidebar.Menu>
              {#if sidebarLoading}
                <Sidebar.MenuItem><Sidebar.MenuSkeleton showIcon /></Sidebar.MenuItem>
                <Sidebar.MenuItem><Sidebar.MenuSkeleton showIcon /></Sidebar.MenuItem>
                <Sidebar.MenuItem><Sidebar.MenuSkeleton /></Sidebar.MenuItem>
              {:else}
                <Sidebar.MenuItem>
                  <Sidebar.MenuButton
                    isActive={activeSidebarItem === 'hubs'}
                    onclick={() => (activeSidebarItem = 'hubs')}
                    tooltipContent="Hubs"
                  >
                    <Wifi /><span>Hubs</span>
                  </Sidebar.MenuButton>
                  <Sidebar.MenuBadge>3</Sidebar.MenuBadge>
                </Sidebar.MenuItem>
                <Sidebar.MenuItem>
                  <Sidebar.MenuButton
                    isActive={activeSidebarItem === 'shockers'}
                    onclick={() => (activeSidebarItem = 'shockers')}
                  >
                    <Zap /><span>Shockers</span>
                  </Sidebar.MenuButton>
                  <Sidebar.MenuAction showOnHover onclick={() => toast('Shocker actions')}>
                    <MoreHorizontal />
                  </Sidebar.MenuAction>
                  <Sidebar.MenuSub>
                    <Sidebar.MenuSubItem>
                      <Sidebar.MenuSubButton href="#sidebar" isActive>
                        Petrainer #1
                      </Sidebar.MenuSubButton>
                    </Sidebar.MenuSubItem>
                    <Sidebar.MenuSubItem>
                      <Sidebar.MenuSubButton href="#sidebar">Petrainer #2</Sidebar.MenuSubButton>
                    </Sidebar.MenuSubItem>
                    <Sidebar.MenuSubItem>
                      <Sidebar.MenuSubButton href="#sidebar" size="sm">
                        size="sm" sub button
                      </Sidebar.MenuSubButton>
                    </Sidebar.MenuSubItem>
                  </Sidebar.MenuSub>
                </Sidebar.MenuItem>
                <Sidebar.MenuItem>
                  <Sidebar.MenuButton
                    variant="outline"
                    isActive={activeSidebarItem === 'shares'}
                    onclick={() => (activeSidebarItem = 'shares')}
                  >
                    <Share2 /><span>Shares (outline)</span>
                  </Sidebar.MenuButton>
                  <Sidebar.MenuAction onclick={() => toast('New share')}>
                    <Plus />
                  </Sidebar.MenuAction>
                </Sidebar.MenuItem>
                <Sidebar.MenuItem>
                  <Sidebar.MenuButton size="sm">
                    <Activity /><span>Activity (sm)</span>
                  </Sidebar.MenuButton>
                  <Sidebar.MenuBadge>12</Sidebar.MenuBadge>
                </Sidebar.MenuItem>
                <Sidebar.MenuItem>
                  <Sidebar.MenuButton aria-disabled="true">
                    <Bell /><span>Disabled</span>
                  </Sidebar.MenuButton>
                </Sidebar.MenuItem>
              {/if}
            </Sidebar.Menu>
          </Sidebar.GroupContent>
        </Sidebar.Group>
      </Sidebar.Content>
      <Sidebar.Footer>
        <Sidebar.Menu>
          <Sidebar.MenuItem>
            <Sidebar.MenuButton>
              <Settings /><span>Settings</span>
            </Sidebar.MenuButton>
          </Sidebar.MenuItem>
        </Sidebar.Menu>
      </Sidebar.Footer>
    </Sidebar.Root>
  </div>
  <p class="text-sm text-muted-foreground">Active item: <code>{activeSidebarItem}</code></p>
</Demo>

<!-- Container -->
<Demo
  title="Container"
  description="Centered, responsive page container with flex-col layout and padding. Bordered here to show its bounds."
  class="block"
>
  <div class="rounded-md border border-dashed">
    <Container class="border border-primary/40 bg-primary/5">
      <span class="text-sm font-medium">Inside &lt;Container&gt;</span>
      <span class="text-sm text-muted-foreground">Children stack vertically with gap-4.</span>
    </Container>
  </div>
</Demo>

<!-- PageHeader -->
<Demo
  title="PageHeader"
  description="Title, optional subtitle and right-aligned action children."
  class="flex-col items-stretch"
>
  <PageHeader title="Hubs" />
  <PageHeader title="Shockers" subtitle="Manage the shockers paired to your hubs." />
  <PageHeader title="API tokens" subtitle="Tokens let third-party apps act on your behalf.">
    <Badge variant="secondary">4 active</Badge>
    <Button variant="outline" size="sm" onclick={() => toast('Refreshing')}>
      <RefreshCw />Refresh
    </Button>
    <Button size="sm" onclick={() => toast('Create token')}><Plus />New token</Button>
  </PageHeader>
</Demo>

<!-- PageLoading -->
<Demo
  title="PageLoading"
  description="Block (h-64) and inline spinners, with or without a label."
  class="grid gap-4 sm:grid-cols-2"
>
  <div class="rounded-md border"><PageLoading /></div>
  <div class="rounded-md border"><PageLoading label="Loading hub information..." /></div>
  <div class="rounded-md border"><PageLoading inline /></div>
  <div class="rounded-md border"><PageLoading inline label="Refreshing shockers..." /></div>
</Demo>

<!-- PageError -->
<Demo
  title="PageError"
  description="Error message with optional retry button and custom label."
  class="grid gap-4 sm:grid-cols-3"
>
  <div class="rounded-md border"><PageError message="Failed to load webhooks." /></div>
  <div class="rounded-md border">
    <PageError
      message="Failed to load hubs."
      onRetry={() => {
        retries++;
        toast(`Retry #${retries}`);
      }}
    />
  </div>
  <div class="rounded-md border">
    <PageError
      message="Could not reach the gateway."
      retryLabel="Reconnect"
      onRetry={() => toast('Reconnecting')}
    />
  </div>
</Demo>

<!-- DotGrid -->
<Demo
  title="DotGrid"
  description="Absolutely positioned dot background with a pointer spotlight. Place it in a relative parent; it tracks pointer movement on that parent itself. Dots use currentColor, so they follow the theme."
  class="grid gap-4 p-0 sm:grid-cols-2"
>
  <div
    class="relative flex h-64 items-center justify-center overflow-hidden rounded-lg border bg-background text-foreground"
  >
    <DotGrid />
    <span class="relative text-sm">Default (theme-aware)</span>
  </div>
  <div
    class="relative flex h-64 items-center justify-center overflow-hidden rounded-lg border bg-background text-foreground"
  >
    <DotGrid
      color="color-mix(in oklab, var(--color-primary) 25%, transparent)"
      spotlightColor="var(--color-primary)"
    />
    <span class="relative text-sm">Custom color / spotlightColor</span>
  </div>
</Demo>

<!-- SVG logos -->
<Demo
  title="SVG logos"
  description="Brand marks from components/svg; all accept a class prop."
  class="grid grid-cols-2 gap-4 sm:grid-cols-4"
>
  {#each logos as logo (logo.name)}
    <div class="flex flex-col items-center gap-2 rounded-md border p-4">
      <logo.component class="size-10" />
      <code class="text-xs">{logo.name}</code>
    </div>
  {/each}
  <div class="col-span-full text-sm text-muted-foreground">
    DiscordLogo, GithubIcon, GoogleLogo and XLogo default to <code>
      fill-black dark:fill-white
    </code>; passing <code>class</code> replaces that default:
  </div>
  <div class="col-span-full flex items-center gap-4">
    <DiscordLogo class="size-8 fill-[#5865F2]" />
    <GithubIcon class="size-8 fill-primary" />
    <XLogo class="size-6 fill-muted-foreground" />
  </div>
</Demo>

<!-- Metadata -->
<BasicTags {...basicProps} />
<OpenGraphTags {...ogProps} />
{#if twitterCard === 'summary'}
  <TwitterSummaryTags {...summaryProps} />
{:else if twitterCard === 'player'}
  <TwitterPlayerTags {...playerProps} />
{:else}
  <TwitterAppTags {...appProps} />
{/if}

<Demo
  title="Metadata"
  description="BasicTags, OpenGraphTags and the Twitter card components render nothing visible; they write into <svelte:head>. They're mounted on this page with the props below."
  class="flex-col items-stretch"
>
  <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
    <div>
      <p class="mb-1 text-sm font-medium">BasicTags</p>
      <pre class="overflow-x-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(
          basicProps,
          null,
          2
        )}</pre>
    </div>
    <div>
      <p class="mb-1 text-sm font-medium">OpenGraphTags</p>
      <pre class="overflow-x-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(
          ogProps,
          null,
          2
        )}</pre>
    </div>
  </div>

  <div class="space-y-2">
    <p class="text-sm font-medium">
      Twitter card (only one twitter:card should be mounted at a time)
    </p>
    <Tabs.Root bind:value={twitterCard}>
      <Tabs.List>
        <Tabs.Trigger value="summary">TwitterSummaryTags</Tabs.Trigger>
        <Tabs.Trigger value="player">TwitterPlayerTags</Tabs.Trigger>
        <Tabs.Trigger value="app">TwitterAppTags</Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
    <pre class="overflow-x-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(
        twitterCard === 'summary'
          ? summaryProps
          : twitterCard === 'player'
            ? playerProps
            : appProps,
        null,
        2
      )}</pre>
  </div>

  <div class="space-y-2">
    <Button variant="outline" class="self-start" onclick={readHead}>Read document.head</Button>
    {#if documentTitle}
      <p class="text-sm">
        <span class="text-muted-foreground">document.title:</span>
        {documentTitle}
      </p>
      <div class="overflow-x-auto rounded-md border">
        <table class="w-full text-left text-xs">
          <thead class="bg-muted">
            <tr><th class="px-3 py-2">name / property</th><th class="px-3 py-2">content</th></tr>
          </thead>
          <tbody>
            {#each headTags as tag, i (i)}
              <tr class="border-t">
                <td class="px-3 py-1.5 font-mono">{tag.key}</td>
                <td class="px-3 py-1.5 break-all">{tag.content}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
</Demo>
