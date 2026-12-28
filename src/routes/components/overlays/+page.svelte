<script lang="ts">
  import {
    Bell,
    Calculator,
    Calendar,
    CircleUser,
    Cog,
    Copy,
    CreditCard,
    LogOut,
    Pencil,
    Plus,
    Settings,
    Share2,
    Smile,
    Trash2,
    UserPlus,
    Zap,
  } from '@lucide/svelte';
  import { toast } from 'svelte-sonner';
  import ConfirmDeleteDialog from '@openshock/svelte-core/components/ConfirmDeleteDialog.svelte';
  import LightSwitch from '@openshock/svelte-core/components/LightSwitch.svelte';
  import PageHeader from '@openshock/svelte-core/components/PageHeader.svelte';
  import {
    dialog,
    type ConfirmResult,
    type DialogRenderProps,
  } from '@openshock/svelte-core/components/dialog-manager/index.js';
  import { Button } from '@openshock/svelte-core/components/ui/button/index.js';
  import * as Command from '@openshock/svelte-core/components/ui/command/index.js';
  import * as Dialog from '@openshock/svelte-core/components/ui/dialog/index.js';
  import * as Drawer from '@openshock/svelte-core/components/ui/drawer/index.js';
  import * as DropdownMenu from '@openshock/svelte-core/components/ui/dropdown-menu/index.js';
  import { Input } from '@openshock/svelte-core/components/ui/input/index.js';
  import { Label } from '@openshock/svelte-core/components/ui/label/index.js';
  import * as Menubar from '@openshock/svelte-core/components/ui/menubar/index.js';
  import * as Popover from '@openshock/svelte-core/components/ui/popover/index.js';
  import * as Sheet from '@openshock/svelte-core/components/ui/sheet/index.js';
  import { Switch } from '@openshock/svelte-core/components/ui/switch/index.js';
  import Demo from '../../_playground/Demo.svelte';

  // Dialog
  let formOpen = $state(false);
  let shockerName = $state('Living room');
  let shockerIntensity = $state(25);
  let savedShocker = $state<string | null>(null);

  function saveShocker(e: SubmitEvent) {
    e.preventDefault();
    savedShocker = `${shockerName} @ ${shockerIntensity}%`;
    formOpen = false;
    toast.success('Shocker saved', { description: savedShocker });
  }

  const logEntries = Array.from({ length: 40 }, (_, i) => ({
    id: i + 1,
    action: ['Shock', 'Vibrate', 'Sound'][i % 3],
    intensity: (i * 7) % 100,
  }));

  // Drawer
  const directions = ['bottom', 'top', 'left', 'right'] as const;
  let drawerOpen = $state(false);
  let drawerGoal = $state(350);

  // Sheet
  const sides = ['top', 'right', 'bottom', 'left'] as const;

  // Popover
  let popoverOpen = $state(false);
  let width = $state('100%');
  let height = $state('25px');

  // Dropdown menu
  let showStatusBar = $state(true);
  let showActivityBar = $state(false);
  let showPanel = $state(false);
  let position = $state('bottom');
  let lastAction = $state('none');

  // Menubar
  let bookmarks = $state(true);
  let fullUrls = $state(false);
  let profile = $state('benoit');

  // Command
  let commandOpen = $state(false);
  let commandValue = $state('');
  let lastCommand = $state('none');

  function runCommand(name: string) {
    lastCommand = name;
    commandOpen = false;
    toast(`Ran "${name}"`);
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      commandOpen = !commandOpen;
    }
  }

  // Toasts
  function fakeRequest(fail = false) {
    return new Promise<{ name: string }>((resolve, reject) =>
      setTimeout(() => (fail ? reject(new Error('Hub offline')) : resolve({ name: 'Hub A' })), 2000)
    );
  }

  function loadingToast() {
    const id = toast.loading('Connecting to hub...');
    setTimeout(() => toast.success('Connected', { id }), 2000);
  }

  function promiseToast(fail: boolean) {
    toast.promise(fakeRequest(fail), {
      loading: 'Pinging hub...',
      success: (data) => `${data.name} responded`,
      error: (err) => `Ping failed: ${(err as Error).message}`,
    });
  }

  // Dialog manager
  let alertResult = $state('');
  let confirmResult = $state<ConfirmResult<{ id: string }> | null>(null);
  let renameResult = $state<string | undefined | null>(null);

  async function showAlert() {
    alertResult = 'waiting...';
    await dialog.alert({
      title: 'Firmware updated',
      desc: 'Your hub is now running firmware 1.4.0.',
      buttonText: 'Nice',
    });
    alertResult = 'acknowledged';
  }

  async function showConfirm() {
    confirmResult = await dialog.confirm({
      title: 'Unlink hub?',
      desc: 'The hub will need to be paired again.',
      data: { id: 'hub-7f3a' },
      confirmButtonText: 'Unlink',
      cancelButtonText: 'Keep',
      descSnippet: hubIdSnippet,
    });
  }

  async function showCustom() {
    renameResult = await dialog.open<{ name: string }, string | undefined>({
      data: { name: 'Bedroom collar' },
      contentSnippet: renameSnippet,
    });
  }

  // ConfirmDeleteDialog
  let deleteOpen = $state(false);
  let deleteFailOpen = $state(false);
  let tokens = $state(['CI token', 'Home Assistant', 'ShockOSC']);
  let tokenToDelete = $state<string | null>(null);
  let alsoRevokeSessions = $state(false);

  function askDelete(name: string) {
    tokenToDelete = name;
    deleteOpen = true;
  }

  async function deleteToken() {
    const name = tokenToDelete;
    await new Promise((r) => setTimeout(r, 1200));
    tokens = tokens.filter((t) => t !== name);
    toast.success(`Deleted ${name}`, {
      description: alsoRevokeSessions ? 'Sessions revoked as well.' : undefined,
    });
  }

  async function deleteFailing() {
    await new Promise((r) => setTimeout(r, 800));
    toast.error('Delete failed; the dialog stays open.');
    throw new Error('Simulated failure');
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#snippet hubIdSnippet(data: { id: string })}
  <span class="mt-1 block">Hub id: <code class="font-mono">{data.id}</code></span>
{/snippet}

{#snippet renameSnippet({
  data,
  resolve,
  close,
}: DialogRenderProps<{ name: string }, string | undefined>)}
  <Dialog.Header>
    <Dialog.Title>Rename shocker</Dialog.Title>
    <Dialog.Description>Custom content rendered via dialog.open().</Dialog.Description>
  </Dialog.Header>
  <form
    class="grid gap-2"
    onsubmit={(e) => {
      e.preventDefault();
      resolve(data.name);
    }}
  >
    <Label for="rename-input">Name</Label>
    <Input id="rename-input" bind:value={data.name} />
    <Dialog.Footer class="mt-2">
      <Button type="button" variant="outline" onclick={close}>Cancel</Button>
      <Button type="submit">Rename</Button>
    </Dialog.Footer>
  </form>
{/snippet}

<PageHeader
  title="Overlays"
  subtitle="Dialogs, drawers, sheets, popovers, menus, the command palette, toasts and the promise-based dialog manager."
/>

<Demo
  title="Dialog"
  description="Modal dialog with header, footer, close button, an embedded form and a scrollable body."
>
  <Dialog.Root>
    <Dialog.Trigger>
      {#snippet child({ props })}
        <Button variant="outline" {...props}>Basic</Button>
      {/snippet}
    </Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Hub connected</Dialog.Title>
        <Dialog.Description>Your hub is online and ready to receive commands.</Dialog.Description>
      </Dialog.Header>
      <Dialog.Footer showCloseButton />
    </Dialog.Content>
  </Dialog.Root>

  <Dialog.Root>
    <Dialog.Trigger>
      {#snippet child({ props })}
        <Button variant="outline" {...props}>No close button</Button>
      {/snippet}
    </Dialog.Trigger>
    <Dialog.Content showCloseButton={false}>
      <Dialog.Header>
        <Dialog.Title>Press Escape or use the footer</Dialog.Title>
        <Dialog.Description>
          <code>showCloseButton=false</code> hides the corner X.
        </Dialog.Description>
      </Dialog.Header>
      <Dialog.Footer>
        <Dialog.Close>
          {#snippet child({ props })}
            <Button {...props}>Got it</Button>
          {/snippet}
        </Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>

  <Dialog.Root bind:open={formOpen}>
    <Dialog.Trigger>
      {#snippet child({ props })}
        <Button {...props}><Pencil /> Edit shocker</Button>
      {/snippet}
    </Dialog.Trigger>
    <Dialog.Content>
      <form class="grid gap-4" onsubmit={saveShocker}>
        <Dialog.Header>
          <Dialog.Title>Edit shocker</Dialog.Title>
          <Dialog.Description>Changes are applied when you save.</Dialog.Description>
        </Dialog.Header>
        <div class="grid gap-2">
          <Label for="shocker-name">Name</Label>
          <Input id="shocker-name" bind:value={shockerName} required />
        </div>
        <div class="grid gap-2">
          <Label for="shocker-intensity">Max intensity (%)</Label>
          <Input
            id="shocker-intensity"
            type="number"
            min={1}
            max={100}
            bind:value={shockerIntensity}
          />
        </div>
        <Dialog.Footer>
          <Button type="button" variant="outline" onclick={() => (formOpen = false)}>Cancel</Button>
          <Button type="submit">Save</Button>
        </Dialog.Footer>
      </form>
    </Dialog.Content>
  </Dialog.Root>

  <Dialog.Root>
    <Dialog.Trigger>
      {#snippet child({ props })}
        <Button variant="secondary" {...props}>Scrollable</Button>
      {/snippet}
    </Dialog.Trigger>
    <Dialog.Content class="max-h-[80vh] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-md">
      <Dialog.Header>
        <Dialog.Title>Activity log</Dialog.Title>
        <Dialog.Description>{logEntries.length} entries; the body scrolls.</Dialog.Description>
      </Dialog.Header>
      <div class="-mx-4 overflow-y-auto px-4">
        <ul class="divide-y">
          {#each logEntries as entry (entry.id)}
            <li class="flex justify-between py-2">
              <span>#{entry.id} {entry.action}</span>
              <span class="text-muted-foreground">{entry.intensity}%</span>
            </li>
          {/each}
        </ul>
      </div>
      <Dialog.Footer showCloseButton />
    </Dialog.Content>
  </Dialog.Root>

  <p class="w-full text-sm text-muted-foreground">
    Form open: {formOpen} · Last saved: {savedShocker ?? 'nothing yet'}
  </p>
</Demo>

<Demo
  title="Drawer"
  description="vaul-svelte drawer in all four directions, plus a nested drawer and bound open state."
>
  {#each directions as direction (direction)}
    <Drawer.Root {direction}>
      <Drawer.Trigger>
        {#snippet child({ props })}
          <Button variant="outline" class="capitalize" {...props}>{direction}</Button>
        {/snippet}
      </Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title class="capitalize">{direction} drawer</Drawer.Title>
          <Drawer.Description>Drag or swipe toward the edge to dismiss.</Drawer.Description>
        </Drawer.Header>
        <Drawer.Footer>
          <Drawer.Close>
            {#snippet child({ props })}
              <Button variant="outline" {...props}>Close</Button>
            {/snippet}
          </Drawer.Close>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  {/each}

  <Drawer.Root bind:open={drawerOpen}>
    <Drawer.Trigger>
      {#snippet child({ props })}
        <Button {...props}>Set daily goal</Button>
      {/snippet}
    </Drawer.Trigger>
    <Drawer.Content>
      <div class="mx-auto w-full max-w-sm">
        <Drawer.Header>
          <Drawer.Title>Daily goal</Drawer.Title>
          <Drawer.Description>Set your daily activity target.</Drawer.Description>
        </Drawer.Header>
        <div class="flex items-center justify-center gap-4 p-4">
          <Button
            variant="outline"
            size="icon"
            onclick={() => (drawerGoal = Math.max(50, drawerGoal - 50))}
          >
            -
          </Button>
          <div class="text-center">
            <div class="text-5xl font-bold tabular-nums">{drawerGoal}</div>
            <div class="text-xs text-muted-foreground uppercase">Calories/day</div>
          </div>
          <Button variant="outline" size="icon" onclick={() => (drawerGoal += 50)}>+</Button>
        </div>
        <Drawer.Footer>
          <Drawer.NestedRoot>
            <Drawer.Trigger>
              {#snippet child({ props })}
                <Button variant="secondary" {...props}>Open nested drawer</Button>
              {/snippet}
            </Drawer.Trigger>
            <Drawer.Content>
              <Drawer.Header>
                <Drawer.Title>Nested drawer</Drawer.Title>
                <Drawer.Description>Stacked on top of the parent drawer.</Drawer.Description>
              </Drawer.Header>
              <Drawer.Footer>
                <Drawer.Close>
                  {#snippet child({ props })}
                    <Button variant="outline" {...props}>Back</Button>
                  {/snippet}
                </Drawer.Close>
              </Drawer.Footer>
            </Drawer.Content>
          </Drawer.NestedRoot>
          <Button onclick={() => (drawerOpen = false)}>Submit</Button>
        </Drawer.Footer>
      </div>
    </Drawer.Content>
  </Drawer.Root>

  <p class="w-full text-sm text-muted-foreground">Open: {drawerOpen} · Goal: {drawerGoal}</p>
</Demo>

<Demo title="Sheet" description="Side panels on every edge, with and without the close button.">
  {#each sides as side (side)}
    <Sheet.Root>
      <Sheet.Trigger>
        {#snippet child({ props })}
          <Button variant="outline" class="capitalize" {...props}>{side}</Button>
        {/snippet}
      </Sheet.Trigger>
      <Sheet.Content {side}>
        <Sheet.Header>
          <Sheet.Title>Edit profile</Sheet.Title>
          <Sheet.Description>Opened from the {side} edge.</Sheet.Description>
        </Sheet.Header>
        <div class="grid gap-2 px-4">
          <Label for="sheet-name-{side}">Display name</Label>
          <Input id="sheet-name-{side}" value="Ollie" />
        </div>
        <Sheet.Footer>
          <Sheet.Close>
            {#snippet child({ props })}
              <Button {...props}>Save changes</Button>
            {/snippet}
          </Sheet.Close>
        </Sheet.Footer>
      </Sheet.Content>
    </Sheet.Root>
  {/each}

  <Sheet.Root>
    <Sheet.Trigger>
      {#snippet child({ props })}
        <Button variant="secondary" {...props}>No close button</Button>
      {/snippet}
    </Sheet.Trigger>
    <Sheet.Content showCloseButton={false}>
      <Sheet.Header>
        <Sheet.Title>Filters</Sheet.Title>
        <Sheet.Description><code>showCloseButton=false</code></Sheet.Description>
      </Sheet.Header>
      <Sheet.Footer>
        <Sheet.Close>
          {#snippet child({ props })}
            <Button variant="outline" {...props}>Done</Button>
          {/snippet}
        </Sheet.Close>
      </Sheet.Footer>
    </Sheet.Content>
  </Sheet.Root>
</Demo>

<Demo title="Popover" description="Anchored floating panel with header, alignment and sides.">
  <Popover.Root bind:open={popoverOpen}>
    <Popover.Trigger>
      {#snippet child({ props })}
        <Button variant="outline" {...props}>Dimensions</Button>
      {/snippet}
    </Popover.Trigger>
    <Popover.Content class="w-80">
      <Popover.Header>
        <Popover.Title>Dimensions</Popover.Title>
        <Popover.Description>Set the dimensions for the layer.</Popover.Description>
      </Popover.Header>
      <div class="grid gap-2">
        <div class="grid grid-cols-3 items-center gap-4">
          <Label for="pop-width">Width</Label>
          <Input id="pop-width" class="col-span-2 h-8" bind:value={width} />
        </div>
        <div class="grid grid-cols-3 items-center gap-4">
          <Label for="pop-height">Height</Label>
          <Input id="pop-height" class="col-span-2 h-8" bind:value={height} />
        </div>
      </div>
      <Popover.Close>
        {#snippet child({ props })}
          <Button size="sm" class="self-end" {...props}>Done</Button>
        {/snippet}
      </Popover.Close>
    </Popover.Content>
  </Popover.Root>

  {#each sides as side (side)}
    <Popover.Root>
      <Popover.Trigger>
        {#snippet child({ props })}
          <Button variant="ghost" class="capitalize" {...props}>{side}</Button>
        {/snippet}
      </Popover.Trigger>
      <Popover.Content {side} align="start" class="w-auto">
        <Popover.Title>side="{side}"</Popover.Title>
        <Popover.Description>align="start"</Popover.Description>
      </Popover.Content>
    </Popover.Root>
  {/each}

  <p class="w-full text-sm text-muted-foreground">
    Open: {popoverOpen} · {width} × {height}
  </p>
</Demo>

<Demo
  title="Dropdown menu"
  description="Labels, groups, shortcuts, checkbox items, radio group, sub menus, disabled and destructive items."
>
  <DropdownMenu.Root>
    <DropdownMenu.Trigger>
      {#snippet child({ props })}
        <Button variant="outline" {...props}><CircleUser /> My account</Button>
      {/snippet}
    </DropdownMenu.Trigger>
    <DropdownMenu.Content class="w-56">
      <DropdownMenu.Group>
        <DropdownMenu.GroupHeading>My account</DropdownMenu.GroupHeading>
        <DropdownMenu.Item onclick={() => (lastAction = 'profile')}>
          <CircleUser /> Profile
          <DropdownMenu.Shortcut>⇧⌘P</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => (lastAction = 'billing')}>
          <CreditCard /> Billing
          <DropdownMenu.Shortcut>⌘B</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Item onclick={() => (lastAction = 'settings')}>
          <Settings /> Settings
          <DropdownMenu.Shortcut>⌘S</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
      </DropdownMenu.Group>
      <DropdownMenu.Separator />
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger><UserPlus /> Invite users</DropdownMenu.SubTrigger>
        <DropdownMenu.SubContent>
          <DropdownMenu.Item onclick={() => (lastAction = 'invite email')}>Email</DropdownMenu.Item>
          <DropdownMenu.Item onclick={() => (lastAction = 'invite link')}>
            Share link
          </DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger inset>More...</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.Item onclick={() => (lastAction = 'invite qr')}>
                QR code
              </DropdownMenu.Item>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        </DropdownMenu.SubContent>
      </DropdownMenu.Sub>
      <DropdownMenu.Item inset onclick={() => (lastAction = 'new team')}>
        New team (inset)
      </DropdownMenu.Item>
      <DropdownMenu.Item disabled>API (disabled)</DropdownMenu.Item>
      <DropdownMenu.Separator />
      <DropdownMenu.Item variant="destructive" onclick={() => (lastAction = 'log out')}>
        <LogOut /> Log out
        <DropdownMenu.Shortcut>⇧⌘Q</DropdownMenu.Shortcut>
      </DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu.Root>

  <DropdownMenu.Root>
    <DropdownMenu.Trigger>
      {#snippet child({ props })}
        <Button variant="outline" {...props}>View</Button>
      {/snippet}
    </DropdownMenu.Trigger>
    <DropdownMenu.Content class="w-56">
      <DropdownMenu.Label>Appearance</DropdownMenu.Label>
      <DropdownMenu.CheckboxItem bind:checked={showStatusBar}>Status bar</DropdownMenu.CheckboxItem>
      <DropdownMenu.CheckboxItem bind:checked={showActivityBar}>
        Activity bar
      </DropdownMenu.CheckboxItem>
      <DropdownMenu.CheckboxItem bind:checked={showPanel} disabled>
        Panel (disabled)
      </DropdownMenu.CheckboxItem>
      <DropdownMenu.Separator />
      <DropdownMenu.Label inset>Panel position</DropdownMenu.Label>
      <DropdownMenu.RadioGroup bind:value={position}>
        <DropdownMenu.RadioItem value="top">Top</DropdownMenu.RadioItem>
        <DropdownMenu.RadioItem value="bottom">Bottom</DropdownMenu.RadioItem>
        <DropdownMenu.RadioItem value="right">Right</DropdownMenu.RadioItem>
      </DropdownMenu.RadioGroup>
    </DropdownMenu.Content>
  </DropdownMenu.Root>

  <p class="w-full text-sm text-muted-foreground">
    Last action: {lastAction} · Status bar: {showStatusBar} · Activity bar: {showActivityBar} · Panel:
    {position}
  </p>
</Demo>

<Demo
  title="Menubar"
  description="Desktop-style menu bar with sub menus, checkbox and radio items."
>
  <Menubar.Root>
    <Menubar.Menu>
      <Menubar.Trigger>File</Menubar.Trigger>
      <Menubar.Content>
        <Menubar.Item>New tab <Menubar.Shortcut>⌘T</Menubar.Shortcut></Menubar.Item>
        <Menubar.Item>New window <Menubar.Shortcut>⌘N</Menubar.Shortcut></Menubar.Item>
        <Menubar.Item disabled>New incognito window</Menubar.Item>
        <Menubar.Separator />
        <Menubar.Sub>
          <Menubar.SubTrigger>Share</Menubar.SubTrigger>
          <Menubar.SubContent>
            <Menubar.Item>Email link</Menubar.Item>
            <Menubar.Item>Messages</Menubar.Item>
            <Menubar.Item>Notes</Menubar.Item>
          </Menubar.SubContent>
        </Menubar.Sub>
        <Menubar.Separator />
        <Menubar.Item>Print... <Menubar.Shortcut>⌘P</Menubar.Shortcut></Menubar.Item>
      </Menubar.Content>
    </Menubar.Menu>
    <Menubar.Menu>
      <Menubar.Trigger>Edit</Menubar.Trigger>
      <Menubar.Content>
        <Menubar.Item>Undo <Menubar.Shortcut>⌘Z</Menubar.Shortcut></Menubar.Item>
        <Menubar.Item>Redo <Menubar.Shortcut>⇧⌘Z</Menubar.Shortcut></Menubar.Item>
        <Menubar.Separator />
        <Menubar.Sub>
          <Menubar.SubTrigger>Find</Menubar.SubTrigger>
          <Menubar.SubContent>
            <Menubar.Item>Search the web</Menubar.Item>
            <Menubar.Separator />
            <Menubar.Item>Find...</Menubar.Item>
            <Menubar.Item>Find next</Menubar.Item>
          </Menubar.SubContent>
        </Menubar.Sub>
        <Menubar.Separator />
        <Menubar.Item variant="destructive"><Trash2 /> Delete</Menubar.Item>
      </Menubar.Content>
    </Menubar.Menu>
    <Menubar.Menu>
      <Menubar.Trigger>View</Menubar.Trigger>
      <Menubar.Content>
        <Menubar.CheckboxItem bind:checked={bookmarks}>
          Always show bookmarks bar
        </Menubar.CheckboxItem>
        <Menubar.CheckboxItem bind:checked={fullUrls}>Always show full URLs</Menubar.CheckboxItem>
        <Menubar.Separator />
        <Menubar.Item inset>Reload <Menubar.Shortcut>⌘R</Menubar.Shortcut></Menubar.Item>
        <Menubar.Item inset disabled>Force reload</Menubar.Item>
      </Menubar.Content>
    </Menubar.Menu>
    <Menubar.Menu>
      <Menubar.Trigger>Profiles</Menubar.Trigger>
      <Menubar.Content>
        <Menubar.Label inset>Switch profile</Menubar.Label>
        <Menubar.RadioGroup bind:value={profile}>
          <Menubar.RadioItem value="andy">Andy</Menubar.RadioItem>
          <Menubar.RadioItem value="benoit">Benoit</Menubar.RadioItem>
          <Menubar.RadioItem value="luis">Luis</Menubar.RadioItem>
        </Menubar.RadioGroup>
        <Menubar.Separator />
        <Menubar.Item inset>Edit...</Menubar.Item>
        <Menubar.Item inset>Add profile...</Menubar.Item>
      </Menubar.Content>
    </Menubar.Menu>
  </Menubar.Root>

  <p class="w-full text-sm text-muted-foreground">
    Bookmarks: {bookmarks} · Full URLs: {fullUrls} · Profile: {profile}
  </p>
</Demo>

<Demo
  title="Command"
  description="Inline filterable command list, and a command palette dialog (button or Ctrl/Cmd+K)."
  class="flex-col items-stretch"
>
  <Command.Root class="max-w-md rounded-lg border" bind:value={commandValue}>
    <Command.Input placeholder="Type a command or search..." />
    <Command.List>
      <Command.Empty>No results found.</Command.Empty>
      <Command.Group heading="Suggestions">
        <Command.Item onSelect={() => (lastCommand = 'Calendar')}>
          <Calendar /> Calendar
        </Command.Item>
        <Command.Item onSelect={() => (lastCommand = 'Search emoji')}>
          <Smile /> Search emoji
        </Command.Item>
        <Command.Item disabled><Calculator /> Calculator (disabled)</Command.Item>
      </Command.Group>
      <Command.Separator />
      <Command.Group heading="Settings">
        <Command.Item onSelect={() => (lastCommand = 'Profile')}>
          <CircleUser /> Profile <Command.Shortcut>⌘P</Command.Shortcut>
        </Command.Item>
        <Command.Item onSelect={() => (lastCommand = 'Billing')}>
          <CreditCard /> Billing <Command.Shortcut>⌘B</Command.Shortcut>
        </Command.Item>
        <Command.LinkItem href="#dialog-manager">
          <Cog /> Jump to dialog manager (link item)
        </Command.LinkItem>
      </Command.Group>
    </Command.List>
  </Command.Root>

  <div class="flex flex-wrap items-center gap-4">
    <Button variant="outline" onclick={() => (commandOpen = true)}>
      Open palette
      <kbd class="rounded border bg-muted px-1.5 font-mono text-xs">Ctrl/⌘ K</kbd>
    </Button>
    <p class="text-sm text-muted-foreground">
      Highlighted: {commandValue || 'n/a'} · Last command: {lastCommand}
    </p>
  </div>

  <Command.Dialog bind:open={commandOpen}>
    <Command.Input placeholder="Search actions..." />
    <Command.List>
      <Command.Empty>No results found.</Command.Empty>
      <Command.Group heading="Actions">
        <Command.Item onSelect={() => runCommand('Send shock')}>
          <Zap /> Send shock <Command.Shortcut>⌘S</Command.Shortcut>
        </Command.Item>
        <Command.Item onSelect={() => runCommand('Add shocker')}>
          <Plus /> Add shocker
        </Command.Item>
        <Command.Item onSelect={() => runCommand('Create share link')}>
          <Share2 /> Create share link
        </Command.Item>
      </Command.Group>
      <Command.Separator />
      <Command.Group heading="Account">
        <Command.Item onSelect={() => runCommand('Notifications')}>
          <Bell /> Notifications
        </Command.Item>
        <Command.Item onSelect={() => runCommand('Settings')}>
          <Settings /> Settings
        </Command.Item>
      </Command.Group>
    </Command.List>
  </Command.Dialog>
</Demo>

<Demo title="Toasts" description="svelte-sonner via the globally mounted <Toaster />.">
  <Button variant="outline" onclick={() => toast('Event has been created')}>Default</Button>
  <Button
    variant="outline"
    onclick={() =>
      toast('Shocker paused', { description: 'It will resume automatically in 10 minutes.' })}
  >
    With description
  </Button>
  <Button variant="outline" onclick={() => toast.success('Settings saved')}>Success</Button>
  <Button variant="outline" onclick={() => toast.info('A new firmware version is available')}>
    Info
  </Button>
  <Button variant="outline" onclick={() => toast.warning('Battery is running low')}>Warning</Button>
  <Button variant="outline" onclick={() => toast.error('Could not reach the hub')}>Error</Button>
  <Button variant="outline" onclick={loadingToast}>Loading, then success</Button>
  <Button variant="outline" onclick={() => promiseToast(false)}>Promise (resolves)</Button>
  <Button variant="outline" onclick={() => promiseToast(true)}>Promise (rejects)</Button>
  <Button
    variant="outline"
    onclick={() =>
      toast('Share link deleted', {
        description: 'Anyone using it lost access.',
        action: { label: 'Undo', onClick: () => toast.success('Share link restored') },
      })}
  >
    With action
  </Button>
  <Button
    variant="outline"
    onclick={() =>
      toast('Copied to clipboard', {
        icon: Copy,
        cancel: { label: 'Dismiss', onClick: () => {} },
      })}
  >
    Custom icon + cancel
  </Button>
  <Button variant="ghost" onclick={() => toast.dismiss()}>Dismiss all</Button>
</Demo>

<Demo
  title="Dialog manager"
  id="dialog-manager"
  description="Promise-based dialogs from the dialog store (rendered by the global <DialogManager />). Calls queue: the oldest open dialog is shown first."
  class="flex-col items-stretch"
>
  <div class="flex flex-wrap gap-4">
    <Button variant="outline" onclick={showAlert}>dialog.alert()</Button>
    <Button variant="outline" onclick={showConfirm}>dialog.confirm()</Button>
    <Button variant="outline" onclick={showCustom}>dialog.open() custom</Button>
    <Button
      variant="secondary"
      onclick={() => {
        dialog.alert({ title: 'First in queue', desc: 'Close me to see the next one.' });
        dialog.alert({ title: 'Second in queue' });
      }}
    >
      Queue two alerts
    </Button>
  </div>
  <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
    <dt class="text-muted-foreground">alert</dt>
    <dd>{alertResult || 'n/a'}</dd>
    <dt class="text-muted-foreground">confirm</dt>
    <dd><code>{confirmResult ? JSON.stringify(confirmResult) : 'n/a'}</code></dd>
    <dt class="text-muted-foreground">open</dt>
    <dd>
      <code>{renameResult === null ? 'n/a' : JSON.stringify(renameResult ?? 'undefined')}</code>
    </dd>
  </dl>
</Demo>

<Demo
  title="ConfirmDeleteDialog"
  description="Awaits onConfirm, shows a spinner while pending, closes on success and stays open if the promise rejects."
  class="flex-col items-stretch"
>
  <ul class="max-w-md divide-y rounded-lg border">
    {#each tokens as token (token)}
      <li class="flex items-center justify-between px-3 py-2 text-sm">
        {token}
        <Button variant="ghost" size="icon-sm" onclick={() => askDelete(token)}>
          <Trash2 />
          <span class="sr-only">Delete {token}</span>
        </Button>
      </li>
    {:else}
      <li class="px-3 py-2 text-sm text-muted-foreground">All tokens deleted.</li>
    {/each}
  </ul>
  <div>
    <Button variant="outline" onclick={() => (deleteFailOpen = true)}>Failing delete</Button>
  </div>

  <ConfirmDeleteDialog bind:open={deleteOpen} title="Delete API token?" onConfirm={deleteToken}>
    {#snippet description()}
      <strong>{tokenToDelete}</strong> will stop working immediately. This cannot be undone.
    {/snippet}
    <div class="flex items-center gap-2">
      <Switch id="revoke-sessions" bind:checked={alsoRevokeSessions} />
      <Label for="revoke-sessions">Also revoke active sessions</Label>
    </div>
  </ConfirmDeleteDialog>

  <ConfirmDeleteDialog
    bind:open={deleteFailOpen}
    title="Remove hub?"
    actionLabel="Remove"
    cancelLabel="Keep hub"
    onConfirm={deleteFailing}
  >
    {#snippet description()}
      This request always fails, so the dialog stays open after the error toast.
    {/snippet}
  </ConfirmDeleteDialog>
</Demo>

<Demo
  title="LightSwitch"
  description="Color scheme dropdown (light, dark, system). It is also mounted in the header. Switching dark to light shows a warning dialog, or a toast when Dark Reader is active."
>
  <LightSwitch />
</Demo>
