<script lang="ts">
  import Keyboard from '@openshock/svelte-core/components/Keyboard.svelte';
  import PageHeader from '@openshock/svelte-core/components/PageHeader.svelte';
  import { Badge, type BadgeVariant } from '@openshock/svelte-core/components/ui/badge/index.js';
  import {
    Button,
    type ButtonSize,
    type ButtonVariant,
  } from '@openshock/svelte-core/components/ui/button/index.js';
  import { Toggle } from '@openshock/svelte-core/components/ui/toggle/index.js';
  import * as ToggleGroup from '@openshock/svelte-core/components/ui/toggle-group/index.js';
  import * as Tooltip from '@openshock/svelte-core/components/ui/tooltip/index.js';
  import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    ArrowRight,
    BadgeCheck,
    Bold,
    ExternalLink,
    Italic,
    LoaderCircle,
    Plus,
    Settings,
    Trash2,
    Underline,
    Volume2,
    VolumeX,
    Zap,
  } from '@lucide/svelte';
  import { toast } from 'svelte-sonner';
  import Demo from '../../_playground/Demo.svelte';

  const buttonVariants: NonNullable<ButtonVariant>[] = [
    'default',
    'secondary',
    'outline',
    'ghost',
    'destructive',
    'link',
  ];
  const textSizes: NonNullable<ButtonSize>[] = ['xs', 'sm', 'default', 'lg'];
  const iconSizes: NonNullable<ButtonSize>[] = ['icon-xs', 'icon-sm', 'icon', 'icon-lg'];
  const badgeVariants: NonNullable<BadgeVariant>[] = [
    'default',
    'secondary',
    'destructive',
    'outline',
    'ghost',
    'link',
  ];
  const sides = ['top', 'right', 'bottom', 'left'] as const;

  let clicks = $state(0);
  let loading = $state(false);

  function fakeSave() {
    loading = true;
    setTimeout(() => {
      loading = false;
      toast.success('Shocker settings saved');
    }, 1200);
  }

  let muted = $state(false);
  let bold = $state(true);
  let italic = $state(false);

  let align = $state('left');
  let formatting = $state<string[]>(['bold']);
  let mode = $state('shock');
  let tooltipOpen = $state(false);
</script>

<PageHeader title="Actions" subtitle="Buttons, badges, toggles, tooltips and keyboard hints." />

<Demo title="Button variants" description="Every variant at the default size.">
  {#each buttonVariants as variant (variant)}
    <Button {variant} onclick={() => clicks++}>{variant}</Button>
  {/each}
  <p class="w-full text-sm text-muted-foreground">Clicked {clicks} times.</p>
</Demo>

<Demo
  title="Button sizes"
  description="Text sizes xs, sm, default, lg for each variant."
  class="flex-col items-stretch"
>
  {#each buttonVariants as variant (variant)}
    <div class="flex flex-wrap items-center gap-3">
      <span class="w-24 text-xs text-muted-foreground">{variant}</span>
      {#each textSizes as size (size)}
        <Button {variant} {size}>{size}</Button>
      {/each}
    </div>
  {/each}
</Demo>

<Demo
  title="Icon buttons"
  description="Sizes icon-xs, icon-sm, icon, icon-lg; give them an aria-label."
  class="flex-col items-stretch"
>
  {#each buttonVariants.filter((v) => v !== 'link') as variant (variant)}
    <div class="flex flex-wrap items-center gap-3">
      <span class="w-24 text-xs text-muted-foreground">{variant}</span>
      {#each iconSizes as size (size)}
        <Button {variant} {size} aria-label="Settings ({size})">
          <Settings />
        </Button>
      {/each}
    </div>
  {/each}
</Demo>

<Demo
  title="Buttons with icons"
  description="Mark leading/trailing icons with data-icon=inline-start / inline-end for tighter padding."
>
  <Button><Plus data-icon="inline-start" /> Add shocker</Button>
  <Button variant="outline">Continue <ArrowRight data-icon="inline-end" /></Button>
  <Button variant="destructive" size="sm"><Trash2 data-icon="inline-start" /> Delete</Button>
  <Button variant="secondary" size="xs"><Zap data-icon="inline-start" /> Test</Button>
  <Button size="lg" disabled={loading} onclick={fakeSave}>
    {#if loading}
      <LoaderCircle data-icon="inline-start" class="animate-spin" /> Saving…
    {:else}
      Save changes
    {/if}
  </Button>
</Demo>

<Demo title="Disabled buttons" description="The disabled prop on buttons and links.">
  {#each buttonVariants as variant (variant)}
    <Button {variant} disabled>{variant}</Button>
  {/each}
  <Button size="icon" disabled aria-label="Settings"><Settings /></Button>
</Demo>

<Demo
  title="Buttons as links"
  description="Passing href renders an <a>. Disabled links drop the href and get aria-disabled."
>
  <Button href="#button-variants">Jump to variants</Button>
  <Button href="https://openshock.org" target="_blank" rel="noreferrer" variant="outline">
    openshock.org <ExternalLink data-icon="inline-end" />
  </Button>
  <Button href="/components/forms" variant="link">Forms page</Button>
  <Button href="/components/forms" variant="secondary" disabled>Disabled link</Button>
</Demo>

<Demo title="Badge variants" description="Every variant, as a <span>.">
  {#each badgeVariants as variant (variant)}
    <Badge {variant}>{variant}</Badge>
  {/each}
</Demo>

<Demo title="Badges with icons" description="SVG children are sized to 12px automatically.">
  <Badge><BadgeCheck data-icon="inline-start" /> Verified</Badge>
  <Badge variant="secondary"><Zap data-icon="inline-start" /> Online</Badge>
  <Badge variant="destructive"><VolumeX data-icon="inline-start" /> Paused</Badge>
  <Badge variant="outline">Firmware 1.4.0 <ArrowRight data-icon="inline-end" /></Badge>
  <Badge variant="ghost"><Settings /></Badge>
</Demo>

<Demo title="Badges as links" description="Passing href renders an <a> with hover styles.">
  {#each badgeVariants as variant (variant)}
    <Badge {variant} href="#badge-variants">{variant} link</Badge>
  {/each}
</Demo>

<Demo
  title="Toggle"
  description="Bindable pressed; variant default/outline; sizes sm/default/lg; disabled."
  class="flex-col items-stretch"
>
  <div class="flex flex-wrap items-center gap-3">
    <Toggle bind:pressed={muted} aria-label="Toggle mute">
      {#if muted}<VolumeX />{:else}<Volume2 />{/if}
    </Toggle>
    <Toggle bind:pressed={bold} variant="outline" aria-label="Toggle bold"><Bold /></Toggle>
    <Toggle bind:pressed={italic} variant="outline">
      <Italic data-icon="inline-start" /> Italic
    </Toggle>
    <span class="text-sm text-muted-foreground">
      muted: {muted}, bold: {bold}, italic: {italic}
    </span>
  </div>
  {#each ['default', 'outline'] as const as variant (variant)}
    <div class="flex flex-wrap items-center gap-3">
      <span class="w-24 text-xs text-muted-foreground">{variant}</span>
      {#each ['sm', 'default', 'lg'] as const as size (size)}
        <Toggle {variant} {size} aria-label="Underline {size}"><Underline /></Toggle>
      {/each}
      <Toggle {variant} pressed>Pressed</Toggle>
      <Toggle {variant} disabled>Disabled</Toggle>
    </div>
  {/each}
</Demo>

<Demo
  title="Toggle group: single"
  description="type=single binds a string value."
  class="flex-col items-start"
>
  <ToggleGroup.Root type="single" bind:value={align} variant="outline">
    <ToggleGroup.Item value="left" aria-label="Align left"><AlignLeft /></ToggleGroup.Item>
    <ToggleGroup.Item value="center" aria-label="Align center"><AlignCenter /></ToggleGroup.Item>
    <ToggleGroup.Item value="right" aria-label="Align right"><AlignRight /></ToggleGroup.Item>
  </ToggleGroup.Root>
  <p class="text-sm text-muted-foreground">align: {align || '(none)'}</p>

  <ToggleGroup.Root type="single" bind:value={mode} spacing={1}>
    <ToggleGroup.Item value="shock">Shock</ToggleGroup.Item>
    <ToggleGroup.Item value="vibrate">Vibrate</ToggleGroup.Item>
    <ToggleGroup.Item value="sound">Sound</ToggleGroup.Item>
    <ToggleGroup.Item value="stop" disabled>Stop (disabled)</ToggleGroup.Item>
  </ToggleGroup.Root>
  <p class="text-sm text-muted-foreground">mode: {mode || '(none)'} (spacing=1, default variant)</p>
</Demo>

<Demo
  title="Toggle group: multiple"
  description="type=multiple binds a string[]."
  class="flex-col items-start"
>
  <ToggleGroup.Root type="multiple" bind:value={formatting} variant="outline">
    <ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
    <ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
    <ToggleGroup.Item value="underline" aria-label="Underline"><Underline /></ToggleGroup.Item>
  </ToggleGroup.Root>
  <p class="text-sm text-muted-foreground">
    formatting: [{formatting.join(', ')}]
  </p>
</Demo>

<Demo
  title="Toggle group: variants, sizes, spacing and orientation"
  description="variant, size, spacing and orientation are set on the root and inherited by items."
  class="flex-col items-stretch"
>
  {#each ['default', 'outline'] as const as variant (variant)}
    {#each ['sm', 'default', 'lg'] as const as size (size)}
      <div class="flex flex-wrap items-center gap-3">
        <span class="w-32 text-xs text-muted-foreground">{variant} / {size}</span>
        <ToggleGroup.Root type="multiple" {variant} {size} value={['bold']}>
          <ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
          <ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
          <ToggleGroup.Item value="underline" aria-label="Underline">
            <Underline />
          </ToggleGroup.Item>
        </ToggleGroup.Root>
        <ToggleGroup.Root type="single" {variant} {size} spacing={2} value="a">
          <ToggleGroup.Item value="a">One</ToggleGroup.Item>
          <ToggleGroup.Item value="b">Two</ToggleGroup.Item>
          <ToggleGroup.Item value="c">Three</ToggleGroup.Item>
        </ToggleGroup.Root>
      </div>
    {/each}
  {/each}
  <div class="flex flex-wrap items-start gap-6">
    <ToggleGroup.Root type="single" orientation="vertical" variant="outline" value="left">
      <ToggleGroup.Item value="left"><AlignLeft data-icon="inline-start" /> Left</ToggleGroup.Item>
      <ToggleGroup.Item value="center">
        <AlignCenter data-icon="inline-start" /> Center
      </ToggleGroup.Item>
      <ToggleGroup.Item value="right">
        <AlignRight data-icon="inline-start" /> Right
      </ToggleGroup.Item>
    </ToggleGroup.Root>
    <ToggleGroup.Root type="single" orientation="vertical" spacing={1} value="center">
      <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
      <ToggleGroup.Item value="center">Center</ToggleGroup.Item>
      <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
    </ToggleGroup.Root>
    <ToggleGroup.Root type="single" variant="outline" disabled value="left">
      <ToggleGroup.Item value="left">Disabled</ToggleGroup.Item>
      <ToggleGroup.Item value="right">group</ToggleGroup.Item>
    </ToggleGroup.Root>
  </div>
</Demo>

<Demo title="Tooltip sides" description="side top/right/bottom/left, with sideOffset.">
  {#each sides as side (side)}
    <Tooltip.Root>
      <Tooltip.Trigger>
        {#snippet child({ props })}
          <Button {...props} variant="outline">{side}</Button>
        {/snippet}
      </Tooltip.Trigger>
      <Tooltip.Content {side} sideOffset={4}>Tooltip on the {side}</Tooltip.Content>
    </Tooltip.Root>
  {/each}
</Demo>

<Demo
  title="Tooltip extras"
  description="Icon-button labels, keyboard hints in content, bindable open, custom delay."
>
  <Tooltip.Root>
    <Tooltip.Trigger>
      {#snippet child({ props })}
        <Button {...props} size="icon" variant="ghost" aria-label="Delete">
          <Trash2 />
        </Button>
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Content>Delete shocker</Tooltip.Content>
  </Tooltip.Root>

  <Tooltip.Root>
    <Tooltip.Trigger>
      {#snippet child({ props })}
        <Button {...props} variant="secondary">Save</Button>
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Content side="bottom">
      Save changes <Keyboard>Ctrl</Keyboard><Keyboard>S</Keyboard>
    </Tooltip.Content>
  </Tooltip.Root>

  <Tooltip.Root bind:open={tooltipOpen} delayDuration={0}>
    <Tooltip.Trigger>
      {#snippet child({ props })}
        <Button {...props} variant="outline">Instant (open: {tooltipOpen})</Button>
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Content side="right">delayDuration = 0</Tooltip.Content>
  </Tooltip.Root>
</Demo>

<Demo title="Keyboard" description="Inline key caps for shortcuts and hints.">
  <div class="flex items-center gap-1">
    <Keyboard>Ctrl</Keyboard>
    <span class="text-muted-foreground">+</span>
    <Keyboard>K</Keyboard>
  </div>
  <div class="flex items-center gap-1">
    <Keyboard>⌘</Keyboard>
    <Keyboard>⇧</Keyboard>
    <Keyboard>P</Keyboard>
  </div>
  <Keyboard>Esc</Keyboard>
  <Keyboard>Enter ↵</Keyboard>
  <p class="w-full text-sm text-muted-foreground">
    Press <Keyboard>Space</Keyboard> to send an emergency stop.
  </p>
</Demo>
