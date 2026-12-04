<script lang="ts">
  import {
    Activity,
    Bell,
    Check,
    ChevronsUpDown,
    Copy,
    Pencil,
    Plus,
    Radio,
    RefreshCw,
    Trash2,
    Wifi,
    Zap,
  } from '@lucide/svelte';
  import Code from '@openshock/svelte-core/components/Code.svelte';
  import EmptyState from '@openshock/svelte-core/components/EmptyState.svelte';
  import PageHeader from '@openshock/svelte-core/components/PageHeader.svelte';
  import TableActionMenu from '@openshock/svelte-core/components/TableActionMenu.svelte';
  import * as Accordion from '@openshock/svelte-core/components/ui/accordion/index.js';
  import * as Avatar from '@openshock/svelte-core/components/ui/avatar/index.js';
  import { Badge } from '@openshock/svelte-core/components/ui/badge/index.js';
  import { Button } from '@openshock/svelte-core/components/ui/button/index.js';
  import * as Card from '@openshock/svelte-core/components/ui/card/index.js';
  import * as Chart from '@openshock/svelte-core/components/ui/chart/index.js';
  import * as Collapsible from '@openshock/svelte-core/components/ui/collapsible/index.js';
  import * as DropdownMenu from '@openshock/svelte-core/components/ui/dropdown-menu/index.js';
  import * as Empty from '@openshock/svelte-core/components/ui/empty/index.js';
  import { Progress } from '@openshock/svelte-core/components/ui/progress/index.js';
  import { ScrollArea } from '@openshock/svelte-core/components/ui/scroll-area/index.js';
  import { Separator } from '@openshock/svelte-core/components/ui/separator/index.js';
  import { Skeleton } from '@openshock/svelte-core/components/ui/skeleton/index.js';
  import { Spinner } from '@openshock/svelte-core/components/ui/spinner/index.js';
  import * as Table from '@openshock/svelte-core/components/ui/table/index.js';
  import { AreaChart, BarChart, LineChart, PieChart } from 'layerchart';
  import { onMount } from 'svelte';
  import { toast } from 'svelte-sonner';
  import Demo from '../../_playground/Demo.svelte';

  // Accordion
  let accordionSingle = $state<string>('item-1');
  let accordionMultiple = $state<string[]>(['wifi']);

  // Avatar
  let avatarStatus = $state<'loading' | 'loaded' | 'error'>('loading');
  let brokenStatus = $state<'loading' | 'loaded' | 'error'>('loading');

  // Collapsible
  let collapsibleOpen = $state(false);

  // Progress
  let progress = $state(13);
  let autoplay = $state(true);
  onMount(() => {
    const id = setInterval(() => {
      if (autoplay) progress = progress >= 100 ? 0 : Math.min(100, progress + 7);
    }, 600);
    return () => clearInterval(id);
  });

  // Skeleton
  let loading = $state(true);

  // Table
  type Shocker = {
    id: string;
    name: string;
    model: string;
    hub: string;
    online: boolean;
    uses: number;
  };
  let shockers = $state<Shocker[]>([
    { id: '1', name: 'Left Arm', model: 'CaiXianlin', hub: 'Bedroom Hub', online: true, uses: 412 },
    { id: '2', name: 'Right Leg', model: 'Petrainer', hub: 'Bedroom Hub', online: true, uses: 128 },
    {
      id: '3',
      name: 'Collar',
      model: 'Petrainer 998DR',
      hub: 'Travel Hub',
      online: false,
      uses: 57,
    },
    { id: '4', name: 'Backup', model: 'CaiXianlin', hub: 'Travel Hub', online: false, uses: 0 },
  ]);
  let totalUses = $derived(shockers.reduce((sum, s) => sum + s.uses, 0));

  // Scroll area
  const logLines = Array.from({ length: 40 }, (_, i) => ({
    time: `12:${String(i).padStart(2, '0')}:07`,
    type: (['Shock', 'Vibrate', 'Sound'] as const)[i % 3],
    intensity: (i * 17) % 100,
  }));
  const hubs = ['Bedroom Hub', 'Travel Hub', 'Office Hub', 'Garage Hub', 'Lab Hub', 'Spare Hub'];

  // Charts
  const barConfig = {
    shock: { label: 'Shock', color: 'var(--chart-1)', icon: Zap },
    vibrate: { label: 'Vibrate', color: 'var(--chart-2)', icon: Activity },
    sound: { label: 'Sound', color: 'var(--chart-3)', icon: Bell },
  } satisfies Chart.ChartConfig;

  const weekly = [
    { day: 'Mon', shock: 42, vibrate: 80, sound: 12 },
    { day: 'Tue', shock: 31, vibrate: 64, sound: 20 },
    { day: 'Wed', shock: 55, vibrate: 92, sound: 9 },
    { day: 'Thu', shock: 18, vibrate: 40, sound: 15 },
    { day: 'Fri', shock: 67, vibrate: 110, sound: 31 },
    { day: 'Sat', shock: 89, vibrate: 140, sound: 44 },
    { day: 'Sun', shock: 73, vibrate: 121, sound: 26 },
  ];

  const barSeries = (Object.keys(barConfig) as (keyof typeof barConfig)[]).map((key) => ({
    key,
    label: barConfig[key].label,
    color: `var(--color-${key})`,
  }));

  let barLayout = $state<'group' | 'stack'>('group');

  const areaConfig = {
    online: {
      label: 'Online hubs',
      theme: { light: 'var(--chart-2)', dark: 'var(--chart-2)' },
    },
    offline: {
      label: 'Offline hubs',
      theme: { light: 'var(--chart-5)', dark: 'var(--chart-5)' },
    },
  } satisfies Chart.ChartConfig;

  const hubHistory = Array.from({ length: 12 }, (_, i) => ({
    date: new Date(2026, i, 1),
    online: Math.round(800 + i * 90 + Math.sin(i) * 120),
    offline: Math.round(200 + Math.cos(i) * 60),
  }));

  const lineConfig = {
    latency: { label: 'Latency (ms)', color: 'var(--chart-4)' },
  } satisfies Chart.ChartConfig;

  const latency = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    latency: Math.round(40 + Math.sin(i / 3) * 18 + (i % 5) * 4),
  }));

  const pieConfig = {
    v1: { label: 'Firmware 1.x', color: 'var(--chart-1)' },
    v2: { label: 'Firmware 2.x', color: 'var(--chart-2)' },
    v3: { label: 'Firmware 3.x', color: 'var(--chart-3)' },
    other: { label: 'Other', color: 'var(--chart-4)' },
  } satisfies Chart.ChartConfig;

  const firmware = [
    { key: 'v1', value: 120, color: 'var(--color-v1)' },
    { key: 'v2', value: 340, color: 'var(--color-v2)' },
    { key: 'v3', value: 610, color: 'var(--color-v3)' },
    { key: 'other', value: 45, color: 'var(--color-other)' },
  ];

  const monthFormat = (d: Date) => d.toLocaleDateString(undefined, { month: 'short' });
  const monthYearFormat = (d: Date) =>
    d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
</script>

<PageHeader
  title="Data display"
  subtitle="Cards, tables, charts, avatars, progress indicators and loading / empty states."
/>

<Demo title="Accordion" description="Single (collapsible) and multiple selection modes.">
  <div class="w-full max-w-sm space-y-2">
    <p class="text-xs text-muted-foreground">
      type="single", open: <Code>{accordionSingle || 'none'}</Code>
    </p>
    <Accordion.Root type="single" bind:value={accordionSingle}>
      <Accordion.Item value="item-1">
        <Accordion.Trigger>What is a hub?</Accordion.Trigger>
        <Accordion.Content>
          An ESP32 running OpenShock firmware that relays commands to shockers over 433 MHz.
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="item-2">
        <Accordion.Trigger>How do I pair a shocker?</Accordion.Trigger>
        <Accordion.Content>
          Add a shocker in the dashboard, then hold the pairing button while sending a command.
        </Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="item-3" disabled>
        <Accordion.Trigger>Disabled item</Accordion.Trigger>
        <Accordion.Content>Unreachable.</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  </div>
  <div class="w-full max-w-sm space-y-2">
    <p class="text-xs text-muted-foreground">
      type="multiple", open: <Code>{JSON.stringify(accordionMultiple)}</Code>
    </p>
    <Accordion.Root type="multiple" bind:value={accordionMultiple}>
      <Accordion.Item value="wifi">
        <Accordion.Trigger>Wi-Fi settings</Accordion.Trigger>
        <Accordion.Content>Configured networks are tried in priority order.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="rf">
        <Accordion.Trigger level={4}>RF transmitter (h4 heading)</Accordion.Trigger>
        <Accordion.Content>TX pin 15, keep-alive enabled.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="estop">
        <Accordion.Trigger>Emergency stop</Accordion.Trigger>
        <Accordion.Content>Long-press the E-Stop button to halt all output.</Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  </div>
</Demo>

<Demo title="Avatar" description="Image, fallback, broken image, sizes, badge and group.">
  <div class="flex flex-col items-center gap-1">
    <Avatar.Root bind:loadingStatus={avatarStatus}>
      <Avatar.Image src="https://github.com/OpenShock.png" alt="OpenShock" />
      <Avatar.Fallback>OS</Avatar.Fallback>
    </Avatar.Root>
    <span class="text-xs text-muted-foreground">image ({avatarStatus})</span>
  </div>
  <div class="flex flex-col items-center gap-1">
    <Avatar.Root>
      <Avatar.Fallback>HV</Avatar.Fallback>
    </Avatar.Root>
    <span class="text-xs text-muted-foreground">fallback only</span>
  </div>
  <div class="flex flex-col items-center gap-1">
    <Avatar.Root bind:loadingStatus={brokenStatus}>
      <Avatar.Image src="https://invalid.example/nope.png" alt="Broken" />
      <Avatar.Fallback>??</Avatar.Fallback>
    </Avatar.Root>
    <span class="text-xs text-muted-foreground">broken ({brokenStatus})</span>
  </div>
  <div class="flex flex-col items-center gap-1">
    <Avatar.Root delayMs={600}>
      <Avatar.Image src="https://github.com/OpenShock.png?delay" alt="Delayed" />
      <Avatar.Fallback>DL</Avatar.Fallback>
    </Avatar.Root>
    <span class="text-xs text-muted-foreground">delayMs=600</span>
  </div>

  <Separator orientation="vertical" class="h-12!" />

  {#each ['sm', 'default', 'lg'] as const as size (size)}
    <div class="flex flex-col items-center gap-1">
      <Avatar.Root {size}>
        <Avatar.Image src="https://github.com/OpenShock.png" alt="OpenShock" />
        <Avatar.Fallback>OS</Avatar.Fallback>
        <Avatar.Badge class="bg-green-500"><Check /></Avatar.Badge>
      </Avatar.Root>
      <span class="text-xs text-muted-foreground">{size} + badge</span>
    </div>
  {/each}

  <Separator orientation="vertical" class="h-12!" />

  {#each ['sm', 'default', 'lg'] as const as size (size)}
    <div class="flex flex-col items-center gap-1">
      <Avatar.Group>
        {#each ['AL', 'BO', 'CY'] as initials (initials)}
          <Avatar.Root {size}>
            <Avatar.Fallback>{initials}</Avatar.Fallback>
          </Avatar.Root>
        {/each}
        <Avatar.GroupCount>+4</Avatar.GroupCount>
      </Avatar.Group>
      <span class="text-xs text-muted-foreground">group {size}</span>
    </div>
  {/each}
</Demo>

<Demo
  title="Card"
  description="Header, title, description, action, content and footer; default and sm sizes."
  class="grid gap-4 md:grid-cols-2"
>
  <Card.Root>
    <Card.Header>
      <Card.Title>Bedroom Hub</Card.Title>
      <Card.Description>Firmware 1.4.0, last seen 2 minutes ago</Card.Description>
      <Card.Action>
        <Badge variant="secondary"><Wifi /> Online</Badge>
      </Card.Action>
    </Card.Header>
    <Card.Content>
      <p class="text-muted-foreground">3 shockers paired, RF transmitter on pin 15.</p>
    </Card.Content>
    <Card.Footer class="justify-end gap-2 border-t pb-4">
      <Button variant="outline" size="sm" onclick={() => toast('Reboot queued')}>
        <RefreshCw /> Reboot
      </Button>
      <Button size="sm" onclick={() => toast.success('Opening settings')}>Settings</Button>
    </Card.Footer>
  </Card.Root>

  <Card.Root size="sm">
    <Card.Header>
      <Card.Title>size="sm"</Card.Title>
      <Card.Description>Tighter spacing for dense layouts.</Card.Description>
      <Card.Action>
        <Button variant="ghost" size="icon-sm" aria-label="Add"><Plus /></Button>
      </Card.Action>
    </Card.Header>
    <Card.Content>
      <p class="text-muted-foreground">Compact cards work well in dashboards and grids.</p>
    </Card.Content>
    <Card.Footer class="border-t pb-3 text-xs text-muted-foreground">Updated just now</Card.Footer>
  </Card.Root>
</Demo>

<Demo title="Collapsible" description="Bindable open state with a custom trigger.">
  <Collapsible.Root bind:open={collapsibleOpen} class="w-full max-w-sm space-y-2">
    <div class="flex items-center justify-between gap-4">
      <span class="text-sm font-semibold">3 shared links</span>
      <Collapsible.Trigger>
        {#snippet child({ props })}
          <Button {...props} variant="ghost" size="icon-sm" aria-label="Toggle">
            <ChevronsUpDown />
          </Button>
        {/snippet}
      </Collapsible.Trigger>
    </div>
    <div class="rounded-md border px-4 py-2 font-mono text-sm">friends-only</div>
    <Collapsible.Content class="space-y-2">
      <div class="rounded-md border px-4 py-2 font-mono text-sm">stream-viewers</div>
      <div class="rounded-md border px-4 py-2 font-mono text-sm">partner</div>
    </Collapsible.Content>
  </Collapsible.Root>
  <p class="text-sm text-muted-foreground">open: <Code>{String(collapsibleOpen)}</Code></p>
</Demo>

<Demo
  title="Empty"
  description="Composable empty-state primitives: Root, Header, Media (default / icon), Title, Description, Content."
  class="grid gap-4 md:grid-cols-2"
>
  <Empty.Root class="border">
    <Empty.Header>
      <Empty.Media variant="icon"><Radio /></Empty.Media>
      <Empty.Title>No hubs yet</Empty.Title>
      <Empty.Description>
        Flash a hub with OpenShock firmware and pair it to get started.
      </Empty.Description>
    </Empty.Header>
    <Empty.Content>
      <Button size="sm" onclick={() => toast('Pairing flow would open here')}>
        <Plus /> Add hub
      </Button>
    </Empty.Content>
  </Empty.Root>
  <Empty.Root class="border">
    <Empty.Header>
      <Empty.Media>
        <Avatar.Group>
          <Avatar.Root size="lg"><Avatar.Fallback>AL</Avatar.Fallback></Avatar.Root>
          <Avatar.Root size="lg"><Avatar.Fallback>BO</Avatar.Fallback></Avatar.Root>
        </Avatar.Group>
      </Empty.Media>
      <Empty.Title>No shares</Empty.Title>
      <Empty.Description>Media variant="default" holds arbitrary content.</Empty.Description>
    </Empty.Header>
  </Empty.Root>
</Demo>

<Demo
  title="EmptyState"
  description="Opinionated wrapper around Empty: default (large) and compact, with optional action."
  class="grid gap-4 md:grid-cols-2"
>
  <EmptyState
    icon={Zap}
    title="No shockers"
    description="Shockers you add or that are shared with you will show up here."
  >
    <Button onclick={() => toast('Add shocker')}><Plus /> Add shocker</Button>
  </EmptyState>
  <div class="flex flex-col gap-4">
    <EmptyState compact icon={Bell} title="No notifications" description="You're all caught up." />
    <EmptyState compact icon={Activity} title="No activity (no description, no action)" />
  </div>
</Demo>

<Demo
  title="Progress"
  description="Animated value with a custom max."
  class="flex-col items-stretch"
>
  <Progress value={progress} />
  <Progress value={progress / 4} max={25} class="h-2" />
  <div class="flex flex-wrap items-center gap-2">
    <Button size="sm" variant="outline" onclick={() => (autoplay = !autoplay)}>
      {autoplay ? 'Pause' : 'Play'}
    </Button>
    <Button size="sm" variant="outline" onclick={() => (progress = Math.max(0, progress - 10))}>
      -10
    </Button>
    <Button size="sm" variant="outline" onclick={() => (progress = Math.min(100, progress + 10))}>
      +10
    </Button>
    <span class="text-sm text-muted-foreground">
      value: <Code>{progress}</Code> / 100 (second bar: max=25, h-2)
    </span>
  </div>
</Demo>

<Demo title="Scroll area" description="Vertical (default), horizontal and both orientations.">
  <ScrollArea class="h-64 w-64 rounded-md border">
    <div class="p-3">
      <h4 class="mb-2 text-sm font-medium">Control log</h4>
      {#each logLines as line, i (i)}
        <div class="flex justify-between py-1 text-sm">
          <span class="font-mono text-muted-foreground">{line.time}</span>
          <span>{line.type}</span>
          <span class="tabular-nums">{line.intensity}%</span>
        </div>
        {#if i < logLines.length - 1}<Separator />{/if}
      {/each}
    </div>
  </ScrollArea>
  <ScrollArea orientation="horizontal" class="w-full max-w-md rounded-md border whitespace-nowrap">
    <div class="flex w-max gap-3 p-3">
      {#each hubs as hub (hub)}
        <div
          class="flex h-24 w-40 shrink-0 flex-col justify-between rounded-md border bg-muted/40 p-3"
        >
          <Radio class="size-4 text-muted-foreground" />
          <span class="text-sm font-medium">{hub}</span>
        </div>
      {/each}
    </div>
  </ScrollArea>
  <ScrollArea orientation="both" class="h-40 w-64 rounded-md border">
    <div class="w-[600px] p-3 text-sm text-muted-foreground">
      {#each logLines.slice(0, 15) as line, i (i)}
        <div class="font-mono">
          {line.time}
          {line.type} at {line.intensity}%, orientation="both" scrolls on both axes
        </div>
      {/each}
    </div>
  </ScrollArea>
</Demo>

<Demo
  title="Separator"
  description="Horizontal and vertical orientations."
  class="flex-col items-stretch"
>
  <div>
    <div class="space-y-1">
      <h4 class="text-sm font-medium">OpenShock</h4>
      <p class="text-sm text-muted-foreground">Open-source shocker control.</p>
    </div>
    <Separator class="my-4" />
    <div class="flex h-5 items-center gap-4 text-sm">
      <span>Hubs</span>
      <Separator orientation="vertical" />
      <span>Shockers</span>
      <Separator orientation="vertical" />
      <span>Shares</span>
    </div>
  </div>
</Demo>

<Demo title="Skeleton" description="Placeholder while content loads.">
  <div class="flex w-full flex-col gap-4">
    <Button size="sm" variant="outline" class="self-start" onclick={() => (loading = !loading)}>
      {loading ? 'Show content' : 'Show skeleton'}
    </Button>
    {#if loading}
      <div class="flex items-center gap-4">
        <Skeleton class="size-12 rounded-full" />
        <div class="space-y-2">
          <Skeleton class="h-4 w-56" />
          <Skeleton class="h-4 w-40" />
        </div>
      </div>
      <Skeleton class="h-32 w-full max-w-md rounded-xl" />
    {:else}
      <div class="flex items-center gap-4">
        <Avatar.Root size="lg" class="size-12">
          <Avatar.Image src="https://github.com/OpenShock.png" alt="OpenShock" />
          <Avatar.Fallback>OS</Avatar.Fallback>
        </Avatar.Root>
        <div>
          <p class="text-sm font-medium">OpenShock</p>
          <p class="text-sm text-muted-foreground">4 hubs, 11 shockers</p>
        </div>
      </div>
      <div
        class="flex h-32 w-full max-w-md items-center justify-center rounded-xl border text-sm text-muted-foreground"
      >
        Loaded content
      </div>
    {/if}
  </div>
</Demo>

<Demo
  title="Spinner"
  description="Sizes, colours and use inside buttons and badges."
  class="items-center"
>
  <Spinner />
  <Spinner class="size-6" />
  <Spinner class="size-8 text-primary" />
  <Spinner class="size-8 text-destructive" aria-label="Deleting" />
  <Button disabled><Spinner /> Saving...</Button>
  <Button variant="outline" disabled><Spinner /> Connecting</Button>
  <Badge variant="secondary"><Spinner class="size-3" /> Syncing</Badge>
</Demo>

<Demo
  title="Table"
  description="Caption, header, body, footer, with a TableActionMenu per row."
  class="block"
>
  <Table.Root>
    <Table.Caption>Your shockers. Use the row menu to edit, copy or remove.</Table.Caption>
    <Table.Header>
      <Table.Row>
        <Table.Head>Name</Table.Head>
        <Table.Head>Model</Table.Head>
        <Table.Head>Hub</Table.Head>
        <Table.Head>Status</Table.Head>
        <Table.Head class="text-right">Uses</Table.Head>
        <Table.Head class="w-10"><span class="sr-only">Actions</span></Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each shockers as shocker (shocker.id)}
        <Table.Row>
          <Table.Cell class="font-medium">{shocker.name}</Table.Cell>
          <Table.Cell>{shocker.model}</Table.Cell>
          <Table.Cell>{shocker.hub}</Table.Cell>
          <Table.Cell>
            <Badge variant={shocker.online ? 'default' : 'outline'}>
              {shocker.online ? 'Online' : 'Offline'}
            </Badge>
          </Table.Cell>
          <Table.Cell class="text-right tabular-nums">{shocker.uses}</Table.Cell>
          <Table.Cell>
            <TableActionMenu>
              <DropdownMenu.Label>{shocker.name}</DropdownMenu.Label>
              <DropdownMenu.Item onSelect={() => toast(`Edit ${shocker.name}`)}>
                <Pencil /> Edit
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onSelect={() => {
                  navigator.clipboard?.writeText(shocker.id);
                  toast.success('Copied ID');
                }}
              >
                <Copy /> Copy ID
              </DropdownMenu.Item>
              <DropdownMenu.Separator />
              <DropdownMenu.Item
                variant="destructive"
                onSelect={() => {
                  shockers = shockers.filter((s) => s.id !== shocker.id);
                  toast(`Removed ${shocker.name}`);
                }}
              >
                <Trash2 /> Remove
              </DropdownMenu.Item>
            </TableActionMenu>
          </Table.Cell>
        </Table.Row>
      {:else}
        <Table.Row>
          <Table.Cell colspan={6} class="h-24 text-center text-muted-foreground">
            No shockers left.
          </Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
    <Table.Footer>
      <Table.Row>
        <Table.Cell colspan={4}>Total</Table.Cell>
        <Table.Cell class="text-right tabular-nums">{totalUses}</Table.Cell>
        <Table.Cell />
      </Table.Row>
    </Table.Footer>
  </Table.Root>
</Demo>

<Demo
  title="Chart: bar"
  description="BarChart with a ChartConfig (colors + icons), grouped or stacked, legend, dot tooltip indicator."
  class="flex-col items-stretch"
>
  <div class="flex gap-2">
    <Button
      size="sm"
      variant={barLayout === 'group' ? 'secondary' : 'ghost'}
      onclick={() => (barLayout = 'group')}
    >
      Grouped
    </Button>
    <Button
      size="sm"
      variant={barLayout === 'stack' ? 'secondary' : 'ghost'}
      onclick={() => (barLayout = 'stack')}
    >
      Stacked
    </Button>
  </div>
  <Chart.Container config={barConfig} class="aspect-auto h-72 w-full">
    <BarChart
      data={weekly}
      x="day"
      series={barSeries}
      seriesLayout={barLayout}
      bandPadding={0.2}
      rule={false}
      legend
      padding={{ top: 4, right: 4, bottom: 48, left: 32 }}
      props={{ bars: { stroke: 'none', radius: 4 }, highlight: { area: { fill: 'none' } } }}
    >
      {#snippet tooltip()}
        <Chart.Tooltip indicator="dot" />
      {/snippet}
    </BarChart>
  </Chart.Container>
</Demo>

<Demo
  title="Chart: area"
  description="Stacked AreaChart over a time axis, theme-based colors, line tooltip indicator."
  class="flex-col items-stretch"
>
  <Chart.Container config={areaConfig} class="aspect-auto h-64 w-full">
    <AreaChart
      data={hubHistory}
      x="date"
      series={[
        { key: 'offline', label: 'Offline hubs', color: 'var(--color-offline)' },
        { key: 'online', label: 'Online hubs', color: 'var(--color-online)' },
      ]}
      seriesLayout="stack"
      rule={false}
      padding={{ top: 4, right: 8, bottom: 24, left: 40 }}
      props={{
        area: { fillOpacity: 0.4 },
        xAxis: { format: monthFormat },
      }}
    >
      {#snippet tooltip()}
        <Chart.Tooltip indicator="line" labelFormatter={monthYearFormat} />
      {/snippet}
    </AreaChart>
  </Chart.Container>
</Demo>

<Demo
  title="Chart: line"
  description="LineChart with points, dashed indicator and a custom formatter snippet."
  class="flex-col items-stretch"
>
  <Chart.Container config={lineConfig} class="aspect-auto h-56 w-full">
    <LineChart
      data={latency}
      x="hour"
      y="latency"
      series={[{ key: 'latency', label: 'Latency (ms)', color: 'var(--color-latency)' }]}
      points
      rule={false}
      padding={{ top: 8, right: 8, bottom: 24, left: 32 }}
      props={{ xAxis: { format: (h: number) => `${h}:00` } }}
    >
      {#snippet tooltip()}
        <Chart.Tooltip indicator="dashed" labelFormatter={(h: number) => `${h}:00 UTC`}>
          {#snippet formatter({ value, name })}
            <div class="flex w-full items-center justify-between gap-4">
              <span class="text-muted-foreground">{name}</span>
              <span class="font-mono font-medium">{value} ms</span>
            </div>
          {/snippet}
        </Chart.Tooltip>
      {/snippet}
    </LineChart>
  </Chart.Container>
</Demo>

<Demo
  title="Chart: pie"
  description="Donut and full PieChart; tooltip with hideLabel / hideIndicator and per-key config labels."
  class="grid gap-4 md:grid-cols-2"
>
  <Chart.Container config={pieConfig} class="mx-auto aspect-square h-64">
    <PieChart
      data={firmware}
      key="key"
      value="value"
      c="color"
      innerRadius={0.6}
      padding={16}
      cornerRadius={4}
      padAngle={0.02}
    >
      {#snippet tooltip()}
        <Chart.Tooltip hideLabel nameKey="key" />
      {/snippet}
    </PieChart>
  </Chart.Container>
  <Chart.Container config={pieConfig} class="mx-auto aspect-square h-64">
    <PieChart data={firmware} key="key" value="value" c="color" padding={16}>
      {#snippet tooltip()}
        <Chart.Tooltip hideIndicator nameKey="key" />
      {/snippet}
    </PieChart>
  </Chart.Container>
</Demo>

<Demo title="Code" description="Inline code element.">
  <p class="text-sm leading-7">
    Install with <Code>pnpm add @openshock/svelte-core</Code>, then import
    <Code>{'{ Button }'}</Code> from <Code>@openshock/svelte-core/components/ui/button</Code>.
  </p>
</Demo>
