<script lang="ts">
  import {
    CalendarDate,
    Time,
    getLocalTimeZone,
    isWeekend,
    now,
    today,
    type DateValue,
    type ZonedDateTime,
  } from '@internationalized/date';
  import {
    AtSign,
    Copy,
    Info,
    KeyRound,
    Link,
    Mail,
    Search,
    Send,
    Server,
    User,
    X,
  } from '@lucide/svelte';
  import * as ColorPicker from '@openshock/svelte-core/components/color-picker/index.js';
  import CopyInput from '@openshock/svelte-core/components/CopyInput.svelte';
  import PageHeader from '@openshock/svelte-core/components/PageHeader.svelte';
  import {
    DateTimePicker,
    TimePicker,
  } from '@openshock/svelte-core/components/datetime-picker/index.js';
  import {
    EmailInput,
    PasswordInput,
    TextInput,
  } from '@openshock/svelte-core/components/input/index.js';
  import MultiSelectCombobox from '@openshock/svelte-core/components/multi-select-combobox/multi-select-combobox.svelte';
  import {
    Calendar,
    Day as CalendarDay,
  } from '@openshock/svelte-core/components/ui/calendar/index.js';
  import { Button } from '@openshock/svelte-core/components/ui/button/index.js';
  import { Checkbox } from '@openshock/svelte-core/components/ui/checkbox/index.js';
  import * as Field from '@openshock/svelte-core/components/ui/field/index.js';
  import { Input } from '@openshock/svelte-core/components/ui/input/index.js';
  import * as InputGroup from '@openshock/svelte-core/components/ui/input-group/index.js';
  import * as InputOTP from '@openshock/svelte-core/components/ui/input-otp/index.js';
  import { Label } from '@openshock/svelte-core/components/ui/label/index.js';
  import { RangeCalendar } from '@openshock/svelte-core/components/ui/range-calendar/index.js';
  import * as Popover from '@openshock/svelte-core/components/ui/popover/index.js';
  import * as Select from '@openshock/svelte-core/components/ui/select/index.js';
  import { Slider } from '@openshock/svelte-core/components/ui/slider/index.js';
  import { Switch } from '@openshock/svelte-core/components/ui/switch/index.js';
  import { Textarea } from '@openshock/svelte-core/components/ui/textarea/index.js';
  import type { ValidationResult } from '@openshock/svelte-core/types/ValidationResult.js';
  import { REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from 'bits-ui';
  import { toast } from 'svelte-sonner';
  import Demo from '../../_playground/Demo.svelte';

  // Color picker
  let color = $state('#e14a6d');
  let colorPopover = $state('#3b82f6');

  // Label
  let labelChecked = $state(false);

  // Field
  let deviceName = $state('');
  let deviceNameErrors = $derived(
    deviceName.trim().length === 0
      ? [{ message: 'A name is required.' }]
      : deviceName.length > 24
        ? [{ message: 'Keep it under 24 characters.' }, { message: 'Avoid special characters.' }]
        : []
  );
  let notifyEmail = $state(true);
  let notifyPush = $state(false);
  let plan = $state<'free' | 'pro'>('free');

  // Input
  let inputText = $state('');
  let inputNumber = $state<number>(42);
  let inputFiles = $state<FileList | null>(null);
  let invalidUrl = $state('not a url');

  // Input group
  let search = $state('');
  let username = $state('');
  let message = $state('');
  let amount = $state('');

  // Input OTP
  let otpDigits = $state('');
  let otpAlnum = $state('');
  let otpInvalid = $state('12');

  // Textarea
  let notes = $state('');

  // Checkbox
  let termsAccepted = $state(false);
  let shockers = $state({ collar: true, vest: false, cuff: false });
  let allShockers = $derived(Object.values(shockers).every(Boolean));
  let someShockers = $derived(!allShockers && Object.values(shockers).some(Boolean));

  // Switch
  let liveControl = $state(true);
  let vibrateOnly = $state(false);

  // Slider
  let intensity = $state(35);
  let durationRange = $state([300, 2500]);
  let stepped = $state(50);
  let vertical = $state(60);
  let verticalRange = $state([20, 80]);

  // Select
  const shockerModels = [
    { value: 'caixianlin', label: 'CaiXianlin' },
    { value: 'petrainer', label: 'Petrainer' },
    { value: 'petrainer998dr', label: 'Petrainer 998DR' },
    { value: 'legacy', label: 'Legacy (unsupported)', disabled: true },
  ];
  let model = $state<string>('');
  let modelLabel = $derived(shockerModels.find((m) => m.value === model)?.label);
  let permissions = $state<string[]>(['shock']);
  let region = $state<string>('eu-west');
  const regions: Record<string, { value: string; label: string; disabled?: boolean }[]> = {
    Europe: [
      { value: 'eu-west', label: 'EU West' },
      { value: 'eu-central', label: 'EU Central' },
    ],
    'North America': [
      { value: 'us-east', label: 'US East' },
      { value: 'us-west', label: 'US West (maintenance)', disabled: true },
    ],
  };
  let regionLabel = $derived(
    Object.values(regions)
      .flat()
      .find((r) => r.value === region)?.label
  );

  // Calendar
  const tz = getLocalTimeZone();
  let calendarValue = $state<DateValue | undefined>(today(tz));
  let calendarDropdown = $state<DateValue | undefined>(undefined);
  let calendarMulti = $state<DateValue[]>([]);
  const markedDays = [3, 14, 21];

  // Range calendar
  let range = $state<{ start: DateValue | undefined; end: DateValue | undefined }>({
    start: today(tz).subtract({ days: 3 }),
    end: today(tz).add({ days: 4 }),
  });

  // Datetime picker
  let dateTime = $state<ZonedDateTime | undefined>(undefined);
  // preset a week ahead so the highlighted day is visibly not "today"
  let dateTimePreset = $state<ZonedDateTime | undefined>(now(tz).add({ days: 7, hours: 1 }));
  let time = $state<Time | undefined>(new Time(13, 37));
  let timeSecond = $state<Time | undefined>(new Time(21, 5, 42));
  let timeWithSeconds = $state<Time | undefined>(new Time(8, 30, 15));

  // Multi-select combobox
  const hubs = [
    { value: 'hub-bedroom', label: 'Bedroom hub' },
    { value: 'hub-living', label: 'Living room hub' },
    { value: 'hub-office', label: 'Office hub' },
    { value: 'hub-travel', label: 'Travel hub' },
  ];
  let selectedHubs = $state<string[]>(['hub-office']);
  let selectedHubsCustom = $state<string[]>([]);

  // Custom inputs
  let displayName = $state('');
  let displayNameResult = $derived<ValidationResult | null>(
    displayName.length === 0
      ? null
      : displayName.length < 3
        ? { valid: false, message: 'Must be at least 3 characters.' }
        : displayName.toLowerCase() === 'admin'
          ? { valid: false, message: 'That name is reserved.', color: 'yellow' }
          : { valid: true, message: 'Looks good!' }
  );
  let email = $state('');
  let emailValid = $state(false);
  let emailNoValidate = $state('');
  let loginPassword = $state('');
  let newPassword = $state('');
  let newPasswordValid = $state(false);
  let newPasswordShown = $state(false);
  let pwnedOnly = $state('');
  let confirmPassword = $state('');
  let confirmResult = $derived<ValidationResult | null>(
    confirmPassword.length === 0
      ? null
      : confirmPassword === newPassword
        ? { valid: true }
        : { valid: false, code: 'passwords_mismatch' }
  );

  // CopyInput
  const apiToken = 'osk_6fA9q2LmZx81TrW4bY0cVnE3';
  const maskedToken = apiToken.slice(0, 8) + '•'.repeat(16);
</script>

<PageHeader
  title="Forms"
  subtitle="Labels, fields, text inputs, selection controls, date and time pickers, and the validated inputs used throughout OpenShock."
/>

<Demo
  title="Label"
  description="Accessible label that dims alongside disabled peers."
  class="flex-col items-start"
>
  <div class="flex items-center gap-2">
    <Checkbox id="label-demo" bind:checked={labelChecked} />
    <Label for="label-demo">Remember this device</Label>
  </div>
  <div class="flex items-center gap-2">
    <Checkbox id="label-disabled" disabled />
    <Label for="label-disabled">Disabled peer (label dims via peer-disabled)</Label>
  </div>
  <p class="text-xs text-muted-foreground">checked: {labelChecked}</p>
</Demo>

<Demo
  title="Field"
  description="Field.Set, Legend (legend/label variants), Group, Field (vertical, horizontal, responsive), Label, Title, Content, Description, Error and Separator."
  class="flex-col items-stretch"
>
  <Field.Set>
    <Field.Legend>Device settings</Field.Legend>
    <Field.Description>Configure how this hub appears in the dashboard.</Field.Description>
    <Field.Group>
      <Field.Field orientation="vertical" data-invalid={deviceNameErrors.length > 0}>
        <Field.Label for="field-device-name">Device name</Field.Label>
        <Input
          id="field-device-name"
          placeholder="Bedroom hub"
          bind:value={deviceName}
          aria-invalid={deviceNameErrors.length > 0}
        />
        <Field.Description>Shown to everyone you share this device with.</Field.Description>
        <Field.Error errors={deviceNameErrors} />
      </Field.Field>

      <Field.Separator />

      <Field.Field orientation="horizontal">
        <Switch id="field-notify-email" bind:checked={notifyEmail} />
        <Field.Label for="field-notify-email">Email notifications (horizontal)</Field.Label>
      </Field.Field>

      <Field.Field orientation="horizontal">
        <Checkbox id="field-notify-push" bind:checked={notifyPush} />
        <Field.Content>
          <Field.Label for="field-notify-push">Push notifications</Field.Label>
          <Field.Description>
            Horizontal field with Field.Content stacking label and description.
          </Field.Description>
        </Field.Content>
      </Field.Field>

      <Field.Separator>Responsive</Field.Separator>

      <Field.Field orientation="responsive">
        <Field.Content>
          <Field.Label for="field-responsive">Hub hostname</Field.Label>
          <Field.Description>Stacks on narrow containers, row on wide.</Field.Description>
        </Field.Content>
        <Input id="field-responsive" placeholder="openshock-hub" class="md:max-w-60" />
      </Field.Field>

      <Field.Field orientation="vertical" data-disabled="true">
        <Field.Label for="field-disabled">Firmware channel (disabled)</Field.Label>
        <Input id="field-disabled" value="stable" disabled />
      </Field.Field>

      <Field.Field orientation="vertical">
        <Field.Label for="field-slotted-error">Slotted error</Field.Label>
        <Input id="field-slotted-error" value="ws://" aria-invalid="true" />
        <Field.Error>Custom error content via children, with <strong>markup</strong>.</Field.Error>
      </Field.Field>
    </Field.Group>
  </Field.Set>

  <Field.Separator />

  <Field.Set>
    <Field.Legend variant="label">Plan (legend variant="label", choice cards)</Field.Legend>
    <Field.Group class="grid gap-3 sm:grid-cols-2">
      <Field.Label for="plan-free">
        <Field.Field orientation="horizontal">
          <Field.Content>
            <Field.Title>Free</Field.Title>
            <Field.Description>Up to 2 hubs and 10 shares.</Field.Description>
          </Field.Content>
          <Checkbox
            id="plan-free"
            checked={plan === 'free'}
            onCheckedChange={(v) => v && (plan = 'free')}
          />
        </Field.Field>
      </Field.Label>
      <Field.Label for="plan-pro">
        <Field.Field orientation="horizontal">
          <Field.Content>
            <Field.Title>Supporter</Field.Title>
            <Field.Description>Unlimited hubs and shares.</Field.Description>
          </Field.Content>
          <Checkbox
            id="plan-pro"
            checked={plan === 'pro'}
            onCheckedChange={(v) => v && (plan = 'pro')}
          />
        </Field.Field>
      </Field.Label>
    </Field.Group>
  </Field.Set>
  <p class="text-xs text-muted-foreground">
    name: "{deviceName}" · email: {notifyEmail} · push: {notifyPush} · plan: {plan}
  </p>
</Demo>

<Demo
  title="Input"
  description="Native input types, disabled, invalid (aria-invalid) and file upload with bound FileList."
  class="grid gap-4 sm:grid-cols-2"
>
  <Field.Field>
    <Field.Label for="in-text">Text</Field.Label>
    <Input id="in-text" placeholder="Type something" bind:value={inputText} />
    <Field.Description>value: "{inputText}"</Field.Description>
  </Field.Field>
  <Field.Field>
    <Field.Label for="in-number">Number</Field.Label>
    <Input id="in-number" type="number" min={0} max={100} bind:value={inputNumber} />
    <Field.Description>value: {inputNumber} ({typeof inputNumber})</Field.Description>
  </Field.Field>
  <Field.Field>
    <Field.Label for="in-email">Email</Field.Label>
    <Input id="in-email" type="email" placeholder="you@openshock.app" />
  </Field.Field>
  <Field.Field>
    <Field.Label for="in-password">Password</Field.Label>
    <Input id="in-password" type="password" value="hunter22" />
  </Field.Field>
  <Field.Field>
    <Field.Label for="in-search">Search</Field.Label>
    <Input id="in-search" type="search" placeholder="Search shockers" />
  </Field.Field>
  <Field.Field>
    <Field.Label for="in-date">Date</Field.Label>
    <Input id="in-date" type="date" />
  </Field.Field>
  <Field.Field>
    <Field.Label for="in-time">Time</Field.Label>
    <Input id="in-time" type="time" />
  </Field.Field>
  <Field.Field>
    <Field.Label for="in-color">Color</Field.Label>
    <Input id="in-color" type="color" value="#7c3aed" class="p-1" />
  </Field.Field>
  <Field.Field data-disabled="true">
    <Field.Label for="in-disabled">Disabled</Field.Label>
    <Input id="in-disabled" value="Read only value" disabled />
  </Field.Field>
  <Field.Field data-invalid="true">
    <Field.Label for="in-invalid">Invalid</Field.Label>
    <Input id="in-invalid" type="url" bind:value={invalidUrl} aria-invalid="true" />
    <Field.Error>Enter a valid URL.</Field.Error>
  </Field.Field>
  <Field.Field class="sm:col-span-2">
    <Field.Label for="in-file">File</Field.Label>
    <Input id="in-file" type="file" multiple bind:files={inputFiles} />
    <Field.Description>
      {#if inputFiles?.length}
        {Array.from(inputFiles)
          .map((f) => `${f.name} (${f.size} B)`)
          .join(', ')}
      {:else}
        No files selected.
      {/if}
    </Field.Description>
  </Field.Field>
</Demo>

<Demo
  title="Input group"
  description="Inline-start/inline-end/block-start/block-end addons, text, buttons in every size and an embedded textarea."
  class="grid gap-4 sm:grid-cols-2"
>
  <InputGroup.Root>
    <InputGroup.Input placeholder="Search..." bind:value={search} />
    <InputGroup.Addon>
      <Search />
    </InputGroup.Addon>
    <InputGroup.Addon align="inline-end">
      {#if search}
        <InputGroup.Button size="icon-xs" aria-label="Clear" onclick={() => (search = '')}>
          <X />
        </InputGroup.Button>
      {/if}
    </InputGroup.Addon>
  </InputGroup.Root>

  <InputGroup.Root>
    <InputGroup.Addon>
      <InputGroup.Text>https://</InputGroup.Text>
    </InputGroup.Addon>
    <InputGroup.Input placeholder="openshock.app" />
    <InputGroup.Addon align="inline-end">
      <InputGroup.Text>.com</InputGroup.Text>
    </InputGroup.Addon>
  </InputGroup.Root>

  <InputGroup.Root>
    <InputGroup.Addon>
      <AtSign />
    </InputGroup.Addon>
    <InputGroup.Input placeholder="username" bind:value={username} />
    <InputGroup.Addon align="inline-end">
      <InputGroup.Button
        size="xs"
        variant="secondary"
        onclick={() => toast.success(`Checked @${username || 'nobody'}`)}
      >
        Check
      </InputGroup.Button>
    </InputGroup.Addon>
  </InputGroup.Root>

  <InputGroup.Root>
    <InputGroup.Addon>
      <InputGroup.Text>$</InputGroup.Text>
    </InputGroup.Addon>
    <InputGroup.Input type="number" placeholder="0.00" bind:value={amount} />
    <InputGroup.Addon align="inline-end">
      <InputGroup.Text>USD</InputGroup.Text>
      <InputGroup.Button
        size="icon-sm"
        aria-label="Info"
        onclick={() => toast.info('Donations are optional')}
      >
        <Info />
      </InputGroup.Button>
    </InputGroup.Addon>
  </InputGroup.Root>

  <InputGroup.Root>
    <InputGroup.Addon align="block-start" class="border-b">
      <Link />
      <InputGroup.Text>Webhook URL (block-start)</InputGroup.Text>
    </InputGroup.Addon>
    <InputGroup.Input placeholder="https://example.com/hook" />
  </InputGroup.Root>

  <InputGroup.Root>
    <InputGroup.Input placeholder="Disabled group" disabled />
    <InputGroup.Addon align="inline-end">
      <InputGroup.Button size="sm" disabled>Save</InputGroup.Button>
    </InputGroup.Addon>
  </InputGroup.Root>

  <InputGroup.Root>
    <InputGroup.Input placeholder="Invalid" value="bad value" aria-invalid="true" />
    <InputGroup.Addon align="inline-end">
      <InputGroup.Text class="text-destructive">Required</InputGroup.Text>
    </InputGroup.Addon>
  </InputGroup.Root>

  <InputGroup.Root class="sm:col-span-2">
    <InputGroup.Textarea
      placeholder="Write a message to your share partner..."
      bind:value={message}
    />
    <InputGroup.Addon align="block-end" class="border-t">
      <InputGroup.Text>{message.length}/280</InputGroup.Text>
      <InputGroup.Button
        size="icon-xs"
        variant="ghost"
        class="ml-auto"
        aria-label="Copy"
        onclick={() => toast('Copied message')}
      >
        <Copy />
      </InputGroup.Button>
      <InputGroup.Button
        size="sm"
        variant="default"
        disabled={!message}
        onclick={() => {
          toast.success('Message sent');
          message = '';
        }}
      >
        <Send /> Send
      </InputGroup.Button>
    </InputGroup.Addon>
  </InputGroup.Root>
</Demo>

<Demo
  title="Input OTP"
  description="Pin input with groups, separators, pattern restriction, invalid and disabled states."
  class="flex-col items-start"
>
  <Field.Field>
    <Field.Label>6-digit code (REGEXP_ONLY_DIGITS, 3 + 3 with separator)</Field.Label>
    <InputOTP.Root
      maxlength={6}
      pattern={REGEXP_ONLY_DIGITS}
      bind:value={otpDigits}
      onComplete={(v: string) => toast.success(`Code entered: ${v}`)}
    >
      {#snippet children({ cells })}
        <InputOTP.Group>
          {#each cells.slice(0, 3) as cell, i (i)}
            <InputOTP.Slot {cell} />
          {/each}
        </InputOTP.Group>
        <InputOTP.Separator />
        <InputOTP.Group>
          {#each cells.slice(3, 6) as cell, i (i)}
            <InputOTP.Slot {cell} />
          {/each}
        </InputOTP.Group>
      {/snippet}
    </InputOTP.Root>
    <Field.Description>value: "{otpDigits}"</Field.Description>
  </Field.Field>

  <Field.Field>
    <Field.Label>Pairing code (letters + digits, 2-2-2, custom separator)</Field.Label>
    <InputOTP.Root maxlength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS} bind:value={otpAlnum}>
      {#snippet children({ cells })}
        {#each [0, 2, 4] as start, g (start)}
          {#if g > 0}
            <InputOTP.Separator class="px-1 text-muted-foreground">·</InputOTP.Separator>
          {/if}
          <InputOTP.Group>
            {#each cells.slice(start, start + 2) as cell, i (i)}
              <InputOTP.Slot {cell} />
            {/each}
          </InputOTP.Group>
        {/each}
      {/snippet}
    </InputOTP.Root>
    <Field.Description>value: "{otpAlnum.toUpperCase()}"</Field.Description>
  </Field.Field>

  <Field.Field>
    <Field.Label>Invalid</Field.Label>
    <InputOTP.Root maxlength={4} bind:value={otpInvalid}>
      {#snippet children({ cells })}
        <InputOTP.Group>
          {#each cells as cell, i (i)}
            <InputOTP.Slot {cell} aria-invalid="true" />
          {/each}
        </InputOTP.Group>
      {/snippet}
    </InputOTP.Root>
  </Field.Field>

  <Field.Field>
    <Field.Label>Disabled</Field.Label>
    <InputOTP.Root maxlength={4} value="42" disabled>
      {#snippet children({ cells })}
        <InputOTP.Group>
          {#each cells as cell, i (i)}
            <InputOTP.Slot {cell} />
          {/each}
        </InputOTP.Group>
      {/snippet}
    </InputOTP.Root>
  </Field.Field>
</Demo>

<Demo
  title="Textarea"
  description="Auto-sizing textarea (field-sizing-content)."
  class="grid gap-4 sm:grid-cols-3"
>
  <Field.Field>
    <Field.Label for="ta-default">Notes</Field.Label>
    <Textarea id="ta-default" placeholder="Anything to remember?" bind:value={notes} />
    <Field.Description>{notes.length} characters</Field.Description>
  </Field.Field>
  <Field.Field data-disabled="true">
    <Field.Label for="ta-disabled">Disabled</Field.Label>
    <Textarea id="ta-disabled" value="Locked by an administrator." disabled />
  </Field.Field>
  <Field.Field data-invalid="true">
    <Field.Label for="ta-invalid">Invalid</Field.Label>
    <Textarea id="ta-invalid" value="?" aria-invalid="true" />
    <Field.Error>Reason must be at least 10 characters.</Field.Error>
  </Field.Field>
</Demo>

<Demo
  title="Checkbox"
  description="Checked, unchecked, indeterminate (select-all), disabled and invalid."
  class="flex-col items-start"
>
  <Field.Field orientation="horizontal">
    <Checkbox id="cb-terms" bind:checked={termsAccepted} />
    <Field.Label for="cb-terms">
      Accept terms ({termsAccepted ? 'checked' : 'unchecked'})
    </Field.Label>
  </Field.Field>

  <div class="space-y-2">
    <Field.Field orientation="horizontal">
      <Checkbox
        id="cb-all"
        checked={allShockers}
        indeterminate={someShockers}
        onCheckedChange={(v) => {
          shockers = { collar: v, vest: v, cuff: v };
        }}
      />
      <Field.Label for="cb-all">
        All shockers ({allShockers ? 'checked' : someShockers ? 'indeterminate' : 'unchecked'})
      </Field.Label>
    </Field.Field>
    <div class="space-y-2 pl-6">
      {#each Object.keys(shockers) as key (key)}
        {const k = $derived(key as keyof typeof shockers)}
        <Field.Field orientation="horizontal">
          <Checkbox id="cb-{k}" bind:checked={shockers[k]} />
          <Field.Label for="cb-{k}" class="capitalize">{k}</Field.Label>
        </Field.Field>
      {/each}
    </div>
  </div>

  <div class="flex flex-wrap gap-6">
    <Field.Field orientation="horizontal">
      <Checkbox id="cb-dis-off" disabled />
      <Field.Label for="cb-dis-off">Disabled</Field.Label>
    </Field.Field>
    <Field.Field orientation="horizontal">
      <Checkbox id="cb-dis-on" disabled checked />
      <Field.Label for="cb-dis-on">Disabled checked</Field.Label>
    </Field.Field>
    <Field.Field orientation="horizontal">
      <Checkbox id="cb-dis-ind" disabled indeterminate />
      <Field.Label for="cb-dis-ind">Disabled indeterminate</Field.Label>
    </Field.Field>
    <Field.Field orientation="horizontal">
      <Checkbox id="cb-invalid" aria-invalid="true" />
      <Field.Label for="cb-invalid">Invalid</Field.Label>
    </Field.Field>
  </div>
</Demo>

<Demo
  title="Switch"
  description="Default and sm sizes, disabled and invalid."
  class="flex-col items-start"
>
  <Field.Field orientation="horizontal">
    <Switch id="sw-live" bind:checked={liveControl} />
    <Field.Label for="sw-live">Live control ({liveControl ? 'on' : 'off'})</Field.Label>
  </Field.Field>
  <Field.Field orientation="horizontal">
    <Switch id="sw-vibrate" size="sm" bind:checked={vibrateOnly} />
    <Field.Label for="sw-vibrate">
      Vibrate only, size="sm" ({vibrateOnly ? 'on' : 'off'})
    </Field.Label>
  </Field.Field>
  <div class="flex flex-wrap gap-6">
    <Field.Field orientation="horizontal">
      <Switch id="sw-dis" disabled />
      <Field.Label for="sw-dis">Disabled</Field.Label>
    </Field.Field>
    <Field.Field orientation="horizontal">
      <Switch id="sw-dis-on" disabled checked />
      <Field.Label for="sw-dis-on">Disabled on</Field.Label>
    </Field.Field>
    <Field.Field orientation="horizontal">
      <Switch id="sw-invalid" aria-invalid="true" />
      <Field.Label for="sw-invalid">Invalid</Field.Label>
    </Field.Field>
  </div>
</Demo>

<Demo
  title="Slider"
  description="Single, range (multiple thumbs), stepped, disabled and vertical orientation."
  class="grid gap-6 sm:grid-cols-[1fr_auto]"
>
  <div class="space-y-6">
    <Field.Field>
      <Field.Label>Intensity: {intensity}%</Field.Label>
      <Slider type="single" bind:value={intensity} max={100} />
    </Field.Field>
    <Field.Field>
      <Field.Label>Duration range: {durationRange[0]}ms - {durationRange[1]}ms</Field.Label>
      <Slider type="multiple" bind:value={durationRange} min={300} max={30000} step={100} />
    </Field.Field>
    <Field.Field>
      <Field.Label>Stepped (step=25): {stepped}</Field.Label>
      <Slider type="single" bind:value={stepped} max={100} step={25} />
    </Field.Field>
    <Field.Field data-disabled="true">
      <Field.Label>Disabled</Field.Label>
      <Slider type="single" value={70} max={100} disabled />
    </Field.Field>
  </div>
  <div class="flex h-48 items-stretch gap-8">
    <div class="flex flex-col items-center gap-2">
      <Slider type="single" orientation="vertical" bind:value={vertical} max={100} />
      <span class="text-xs text-muted-foreground">{vertical}</span>
    </div>
    <div class="flex flex-col items-center gap-2">
      <Slider type="multiple" orientation="vertical" bind:value={verticalRange} max={100} />
      <span class="text-xs text-muted-foreground">{verticalRange.join('-')}</span>
    </div>
  </div>
</Demo>

<Demo
  title="Select"
  description="Single and multiple selection, groups with headings, separators, labels, disabled items, sizes and disabled trigger."
>
  <Field.Field class="w-56">
    <Field.Label>Shocker model</Field.Label>
    <Select.Root type="single" bind:value={model}>
      <Select.Trigger class="w-full">{modelLabel ?? 'Select a model'}</Select.Trigger>
      <Select.Content>
        <Select.Label>Supported models</Select.Label>
        {#each shockerModels as m (m.value)}
          <Select.Item value={m.value} label={m.label} disabled={m.disabled} />
        {/each}
      </Select.Content>
    </Select.Root>
    <Field.Description>value: "{model}"</Field.Description>
  </Field.Field>

  <Field.Field class="w-56">
    <Field.Label>Permissions (multiple)</Field.Label>
    <Select.Root type="multiple" bind:value={permissions}>
      <Select.Trigger class="w-full">
        {permissions.length ? permissions.join(', ') : 'None'}
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="shock" label="Shock" />
        <Select.Item value="vibrate" label="Vibrate" />
        <Select.Item value="sound" label="Sound" />
        <Select.Separator />
        <Select.Item value="live" label="Live control" />
      </Select.Content>
    </Select.Root>
    <Field.Description>value: [{permissions.join(', ')}]</Field.Description>
  </Field.Field>

  <Field.Field class="w-56">
    <Field.Label>Region (groups, size="sm")</Field.Label>
    <Select.Root type="single" bind:value={region}>
      <Select.Trigger size="sm" class="w-full">
        <Server />
        {regionLabel ?? 'Pick a region'}
      </Select.Trigger>
      <Select.Content>
        {#each Object.entries(regions) as [group, items], gi (group)}
          {#if gi > 0}
            <Select.Separator />
          {/if}
          <Select.Group>
            <Select.GroupHeading>{group}</Select.GroupHeading>
            {#each items as item (item.value)}
              <Select.Item value={item.value} label={item.label} disabled={item.disabled} />
            {/each}
          </Select.Group>
        {/each}
      </Select.Content>
    </Select.Root>
    <Field.Description>value: "{region}"</Field.Description>
  </Field.Field>

  <Field.Field class="w-56" data-disabled="true">
    <Field.Label>Disabled</Field.Label>
    <Select.Root type="single" disabled>
      <Select.Trigger class="w-full">Unavailable</Select.Trigger>
      <Select.Content>
        <Select.Item value="x" label="x" />
      </Select.Content>
    </Select.Root>
  </Field.Field>

  <Field.Field class="w-56" data-invalid="true">
    <Field.Label>Invalid</Field.Label>
    <Select.Root type="single">
      <Select.Trigger class="w-full" aria-invalid="true">Required</Select.Trigger>
      <Select.Content>
        <Select.Item value="a" label="Option A" />
      </Select.Content>
    </Select.Root>
  </Field.Field>
</Demo>

<Demo
  title="Calendar"
  description="Single, multiple, caption layouts, multiple months, outline nav buttons, unavailable weekends and a custom day snippet."
>
  <div class="space-y-1">
    <Calendar type="single" bind:value={calendarValue} class="rounded-lg border" />
    <p class="text-xs wrap-anywhere text-muted-foreground">
      single: {calendarValue?.toString() ?? 'none'}
    </p>
  </div>
  <div class="space-y-1">
    <Calendar
      type="single"
      bind:value={calendarDropdown}
      captionLayout="dropdown"
      buttonVariant="outline"
      minValue={new CalendarDate(2020, 1, 1)}
      maxValue={new CalendarDate(2030, 12, 31)}
      class="rounded-lg border"
    />
    <p class="text-xs wrap-anywhere text-muted-foreground">
      captionLayout="dropdown", buttonVariant="outline": {calendarDropdown?.toString() ?? 'none'}
    </p>
  </div>
  <div class="space-y-1">
    <Calendar
      type="multiple"
      bind:value={calendarMulti}
      isDateUnavailable={(d) => isWeekend(d, 'en-US')}
      class="rounded-lg border"
    >
      {#snippet day({ day, outsideMonth })}
        <CalendarDay
          class={!outsideMonth && markedDays.includes(day.day)
            ? 'font-bold text-primary underline underline-offset-2'
            : undefined}
        />
      {/snippet}
    </Calendar>
    <p class="max-w-64 text-xs text-muted-foreground">
      multiple, weekends unavailable, days {markedDays.join('/')} marked via day snippet: {calendarMulti
        .map((d) => d.toString())
        .join(', ') || 'none'}
    </p>
  </div>
  <div class="space-y-1">
    <Calendar type="single" captionLayout="dropdown-months" class="rounded-lg border" />
    <p class="text-xs wrap-anywhere text-muted-foreground">captionLayout="dropdown-months"</p>
  </div>
  <div class="space-y-1">
    <Calendar type="single" captionLayout="dropdown-years" class="rounded-lg border" />
    <p class="text-xs wrap-anywhere text-muted-foreground">captionLayout="dropdown-years"</p>
  </div>
  <div class="space-y-1">
    <Calendar
      type="single"
      numberOfMonths={2}
      locale="de-DE"
      weekdayFormat="long"
      disableDaysOutsideMonth
      class="rounded-lg border"
    />
    <p class="text-xs text-muted-foreground">
      numberOfMonths=2, locale="de-DE", disableDaysOutsideMonth
    </p>
  </div>
</Demo>

<Demo
  title="Range calendar"
  description="Start/end range selection across two months."
  class="flex-col items-start"
>
  <RangeCalendar bind:value={range} numberOfMonths={2} class="rounded-lg border" />
  <p class="text-xs wrap-anywhere text-muted-foreground">
    start: {range.start?.toString() ?? 'none'} · end: {range.end?.toString() ?? 'none'}
  </p>
</Demo>

<Demo
  title="Color picker"
  description="Area, hue and alpha sliders, format select, one field per channel, and a compact version in a popover."
  class="items-start"
>
  <ColorPicker.Root bind:value={color}>
    <ColorPicker.Area />
    <ColorPicker.HueSlider />
    <ColorPicker.AlphaSlider />
    <ColorPicker.FormatSelect />
    <div class="grid grid-cols-4 gap-1">
      <ColorPicker.ChannelInputs />
      <ColorPicker.AlphaInput />
    </div>
    <p class="text-xs text-muted-foreground">value: {color}</p>
  </ColorPicker.Root>
  <ColorPicker.Root bind:value={colorPopover}>
    <Popover.Root>
      <Popover.Trigger>
        {#snippet child({ props })}
          <Button variant="outline" {...props}>
            <span class="size-4 rounded-sm border" style:background={colorPopover}></span>
            {colorPopover}
          </Button>
        {/snippet}
      </Popover.Trigger>
      <Popover.Content class="w-64">
        <ColorPicker.Area />
        <ColorPicker.HueSlider />
        <ColorPicker.Input />
      </Popover.Content>
    </Popover.Root>
  </ColorPicker.Root>
</Demo>

<Demo
  title="Date & time pickers"
  description="DateTimePicker (popover with time + calendar) and TimePicker in labels and dotted views. The preset picker opens on its highlighted date and follows external changes; each TimePicker gets unique input ids, so every label focuses its own field."
  class="flex-col items-start"
>
  <div class="flex flex-wrap gap-6">
    <div class="space-y-1">
      <DateTimePicker bind:date={dateTime} setDate={(d) => toast(`setDate: ${d.toString()}`)} />
      <p class="text-xs wrap-anywhere text-muted-foreground">
        empty start: {dateTime?.toString() ?? 'none'}
      </p>
    </div>
    <div class="space-y-1">
      <DateTimePicker bind:date={dateTimePreset} locale="en-GB" />
      <p class="text-xs wrap-anywhere text-muted-foreground">
        preset, locale="en-GB": {dateTimePreset?.toString() ?? 'none'}
      </p>
      <div class="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onclick={() => (dateTimePreset = dateTimePreset?.subtract({ days: 1, minutes: 15 }))}
        >
          -1 day, -15 min
        </Button>
        <Button
          size="sm"
          variant="outline"
          onclick={() => (dateTimePreset = dateTimePreset?.add({ days: 1, minutes: 15 }))}
        >
          +1 day, +15 min
        </Button>
      </div>
    </div>
  </div>
  <div class="flex flex-wrap items-end gap-8">
    <div class="space-y-1">
      <TimePicker bind:time />
      <p class="text-xs wrap-anywhere text-muted-foreground">view="labels": {time?.toString()}</p>
    </div>
    <div class="space-y-1">
      <TimePicker bind:time={timeSecond} showSeconds />
      <p class="text-xs wrap-anywhere text-muted-foreground">
        second view="labels", showSeconds: {timeSecond?.toString()}
      </p>
    </div>
    <div class="space-y-1">
      <TimePicker bind:time={timeWithSeconds} view="dotted" showSeconds />
      <p class="text-xs wrap-anywhere text-muted-foreground">
        view="dotted", showSeconds: {timeWithSeconds?.toString()}
      </p>
    </div>
  </div>
</Demo>

<Demo
  title="Multi-select combobox"
  description="Searchable multi-select with checkboxes, custom item snippet, loading and disabled states."
  class="grid gap-4 sm:grid-cols-2"
>
  <div class="space-y-1">
    <MultiSelectCombobox
      label="Hubs"
      options={hubs}
      bind:selected={selectedHubs}
      placeholder="Search hubs..."
      noMatchText="No hub found."
    />
    <p class="text-xs text-muted-foreground">selected: [{selectedHubs.join(', ')}]</p>
  </div>
  <div class="space-y-1">
    <MultiSelectCombobox
      label="Hubs (custom item + selectText)"
      options={hubs}
      bind:selected={selectedHubsCustom}
      selectText="Choose hubs"
      placeholder="Search hubs..."
      noMatchText="No hub found."
    >
      {#snippet item(option)}
        <Server class="size-4 text-muted-foreground" />
        <span>{option.label}</span>
        <span class="ml-auto font-mono text-xs text-muted-foreground">{option.value}</span>
      {/snippet}
    </MultiSelectCombobox>
    <p class="text-xs text-muted-foreground">selected: [{selectedHubsCustom.join(', ')}]</p>
  </div>
  <MultiSelectCombobox
    label="Loading"
    options={[]}
    selected={[]}
    placeholder="Loading hubs..."
    noMatchText="Nothing yet."
    loading
  />
  <MultiSelectCombobox
    label="Disabled"
    options={hubs}
    selected={['hub-bedroom']}
    placeholder="Search hubs..."
    noMatchText="No hub found."
    disabled
  />
</Demo>

<Demo
  title="Validated inputs"
  description="TextInput, EmailInput and PasswordInput with icons, validation messages, strength meter and pwned-password checks."
  class="grid gap-x-6 gap-y-2 sm:grid-cols-2"
>
  <div>
    <TextInput
      label="Display name (TextInput + custom validationResult)"
      placeholder="Try 'ab' or 'admin'"
      bind:value={displayName}
      validationResult={displayNameResult}
      Icon={User}
    />
  </div>
  <div>
    <TextInput label="Search (type=search, after snippet)" type="search" bind:value={search}>
      {#snippet after()}
        <InputGroup.Button
          size="icon-xs"
          aria-label="Search"
          onclick={() => toast(`Search: ${search}`)}
        >
          <Search />
        </InputGroup.Button>
      {/snippet}
    </TextInput>
  </div>
  <div>
    <EmailInput
      label="Email (validates)"
      placeholder="you@openshock.app"
      bind:value={email}
      bind:valid={emailValid}
      Icon={Mail}
    />
    <p class="text-xs text-muted-foreground">valid: {emailValid}</p>
  </div>
  <div>
    <EmailInput
      label="Email (validate=false)"
      placeholder="anything goes"
      bind:value={emailNoValidate}
      validate={false}
    />
  </div>
  <div>
    <PasswordInput
      label="Password (login, forgotHref)"
      placeholder="Your password"
      bind:value={loginPassword}
      forgotHref="#validated-inputs"
      Icon={KeyRound}
    />
  </div>
  <div>
    <PasswordInput
      label="New password (validate + strength meter)"
      placeholder="At least 12 characters"
      autocomplete="new-password"
      bind:value={newPassword}
      bind:valid={newPasswordValid}
      bind:valueShown={newPasswordShown}
      validate
      showStrengthMeter
      onPwnedCheckError={() => toast.error('Could not reach Have I Been Pwned')}
    />
    <p class="text-xs text-muted-foreground">
      valid: {newPasswordValid} · shown: {newPasswordShown}
    </p>
  </div>
  <div>
    <PasswordInput
      label="Confirm password (custom ValidationResult)"
      autocomplete="new-password"
      bind:value={confirmPassword}
      validate={confirmResult}
    />
  </div>
  <div>
    <PasswordInput
      label="Pwned check only (validate='pwned')"
      placeholder="Try 'password123'"
      bind:value={pwnedOnly}
      validate="pwned"
    />
  </div>
</Demo>

<Demo
  title="Copy input"
  description="Read-only value with a copy-to-clipboard button, optional icon snippet and masked display value."
  class="flex-col items-stretch"
>
  <CopyInput value="https://openshock.app/s/8f2c1a" />
  <CopyInput value={apiToken} displayValue={maskedToken}>
    {#snippet icon()}
      <KeyRound class="size-5 text-muted-foreground" />
    {/snippet}
  </CopyInput>
</Demo>
