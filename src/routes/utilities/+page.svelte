<script lang="ts">
  import 'temporal-polyfill/global';

  import { Check, Copy, Minus, Plus, RefreshCw, RotateCcw, ShieldCheck } from '@lucide/svelte';
  import { checkPwnedCount } from '@openshock/svelte-core/api/pwnedPasswords.js';
  import Code from '@openshock/svelte-core/components/Code.svelte';
  import PageHeader from '@openshock/svelte-core/components/PageHeader.svelte';
  import { Badge } from '@openshock/svelte-core/components/ui/badge/index.js';
  import { Button } from '@openshock/svelte-core/components/ui/button/index.js';
  import { Input } from '@openshock/svelte-core/components/ui/input/index.js';
  import { Label } from '@openshock/svelte-core/components/ui/label/index.js';
  import { Progress } from '@openshock/svelte-core/components/ui/progress/index.js';
  import * as Table from '@openshock/svelte-core/components/ui/table/index.js';
  import * as ToggleGroup from '@openshock/svelte-core/components/ui/toggle-group/index.js';
  import { IsMobile } from '@openshock/svelte-core/hooks/index.js';
  import {
    baseLocale,
    initCoreI18n,
    locales,
    type Locale,
  } from '@openshock/svelte-core/i18n/index.js';
  import {
    getPasswordStrength,
    getValidationMessage,
    isEmailAddress,
    validateEmail,
    validatePassword,
    validatePasswordMatch,
  } from '@openshock/svelte-core/inputvalidation/index.js';
  import { usePersistedState } from '@openshock/svelte-core/state/classes/persisted-state.svelte.js';
  import {
    ColorScheme,
    colorScheme,
    getDarkReaderState,
  } from '@openshock/svelte-core/state/color-scheme-state.svelte.js';
  import {
    HasBoolean,
    HasNumber,
    HasObject,
    HasString,
    HasStringArray,
    HasStringOrNull,
    isArrayBuffer,
    isBoolean,
    isDate,
    isNumber,
    isObject,
    isString,
    isStringOrNull,
    isTwitterHandle,
  } from '@openshock/svelte-core/typeguards/index.js';
  import { twTextColor } from '@openshock/svelte-core/types/Tailwind.js';
  import {
    GetValResColor,
    type ValidationResult,
  } from '@openshock/svelte-core/types/ValidationResult.js';
  import { copyToClipboard, useClipboard } from '@openshock/svelte-core/utils/clipboard.svelte.js';
  import {
    binstrToU8arr,
    NumberToHexPadded,
    u8arrToBinstr,
  } from '@openshock/svelte-core/utils/convert.js';
  import { ArrayBufferToHex, HashBuffer, HashString } from '@openshock/svelte-core/utils/crypto.js';
  import { useDebounce } from '@openshock/svelte-core/utils/debounce.js';
  import { DecodeString, EncodeString, escapeHtml } from '@openshock/svelte-core/utils/encoding.js';
  import { calculateStringEntropy } from '@openshock/svelte-core/utils/entropy.js';
  import {
    clamp,
    DegToRad,
    getCircleX,
    getCircleY,
    invLerp,
    lerp,
    RadToDeg,
  } from '@openshock/svelte-core/utils/math.js';
  import { md5 } from '@openshock/svelte-core/utils/md5.js';
  import { isTruthy } from '@openshock/svelte-core/utils/parse.js';
  import { randStr } from '@openshock/svelte-core/utils/rand.js';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { createNowTicker } from '@openshock/svelte-core/utils/temporal-ticker.js';
  import {
    durationBetween,
    formatDuration,
    formatElapsed,
  } from '@openshock/svelte-core/utils/temporal.js';
  import {
    durationToString,
    elapsedToString,
    formatDurationSeconds,
  } from '@openshock/svelte-core/utils/time.js';
  import { onDestroy, onMount } from 'svelte';
  import { toast } from 'svelte-sonner';
  import Demo from '../_playground/Demo.svelte';

  // Client-only values (storage, matchMedia, DOM) render after mount to avoid hydration drift.
  let mounted = $state(false);
  let darkReader = $state<ReturnType<typeof getDarkReaderState> | null>(null);
  onMount(() => {
    mounted = true;
    darkReader = getDarkReaderState();
  });

  // i18n
  let locale = $state<Locale>(baseLocale);
  function selectLocale(next: Locale) {
    locale = next;
    initCoreI18n({ getLocale: () => next });
  }
  // Point the package runtime back at English when leaving the page.
  onDestroy(() => initCoreI18n({ getLocale: () => baseLocale }));

  function colorClass(result: ValidationResult) {
    return twTextColor[GetValResColor(result)];
  }

  // Email
  let email = $state('hub-owner@openshock.app');
  let emailResult = $derived(validateEmail(email));
  const emailSamples = [
    'hub-owner@openshock.app',
    'me+alerts@example.com',
    'not-an-email',
    'a@b.c',
    '',
  ];

  // Password
  let password = $state('correct horse battery staple');
  let passwordConfirm = $state('correct horse battery stapel');
  let passwordResult = $derived(validatePassword(password));
  let matchResult = $derived(validatePasswordMatch(password, passwordConfirm));
  let strength = $derived(getPasswordStrength(password));
  let entropy = $derived(calculateStringEntropy(password));

  const allIssues: ValidationResult[] = [
    { valid: false, code: 'password_too_short' },
    { valid: false, code: 'password_too_long', length: 300 },
    { valid: false, code: 'password_only_whitespace' },
    { valid: false, code: 'password_edge_whitespace' },
    { valid: false, code: 'password_pwned', count: 1 },
    { valid: false, code: 'password_pwned', count: 52_256 },
    { valid: false, code: 'password_checking' },
    { valid: false, code: 'passwords_mismatch' },
    { valid: false, code: 'email_invalid' },
    { valid: false, code: 'email_alias' },
    { valid: true, message: 'App-localized text result (valid)' },
    { valid: false, message: 'Custom colour override', color: 'yellow' },
    { valid: true },
  ];

  // Pwned passwords
  let pwnedInput = $state('password123');
  let pwnedPrefix = $state<string | null>(null);
  let pwnedLoading = $state(false);
  let pwnedResult = $state<ValidationResult | null>(null);

  async function checkPwned() {
    if (!pwnedInput) return;
    pwnedLoading = true;
    pwnedResult = { valid: false, code: 'password_checking', color: 'gray' };
    try {
      pwnedPrefix = (await HashString(pwnedInput, 'SHA-1')).slice(0, 5).toUpperCase();
      const count = await checkPwnedCount(pwnedInput);
      pwnedResult =
        count > 0
          ? { valid: false, code: 'password_pwned', count }
          : { valid: true, message: 'Not found in any known breach' };
    } catch (error) {
      pwnedResult = null;
      toast.error(error instanceof Error ? error.message : 'Lookup failed');
    } finally {
      pwnedLoading = false;
    }
  }

  // Hashing & encoding
  let hashText = $state('OpenShock <3 & "friends"');
  let bytes = $derived(EncodeString(hashText));
  let md5Hex = $derived(md5(bytes));
  let base64 = $derived(btoa(u8arrToBinstr(bytes)));
  let roundTrip = $derived(DecodeString(binstrToU8arr(atob(base64))));
  let sha1 = $state('');
  let sha256 = $state('');
  let sha256ViaBuffer = $state('');

  $effect(() => {
    const text = hashText;
    let stale = false;
    Promise.all([
      HashString(text, 'SHA-1'),
      HashString(text, 'SHA-256'),
      HashBuffer(EncodeString(text), 'SHA-256'),
    ]).then(([a, b, c]) => {
      if (stale) return;
      sha1 = a;
      sha256 = b;
      sha256ViaBuffer = c;
    });
    return () => {
      stale = true;
    };
  });

  let hexNumber = $state(48879);
  let hexPad = $state(8);

  // Math
  let degrees = $state(45);
  let mathValue = $state(140);
  let clamped = $derived(clamp(mathValue, 0, 100));
  let t = $derived(invLerp(0, 100, clamped));
  const radius = 40;
  let pointX = $derived(getCircleX(radius, degrees));
  let pointY = $derived(getCircleY(radius, degrees));

  // Parse
  let truthyInput = $state('Yes');
  const truthySamples: (boolean | number | string | null | undefined)[] = [
    true,
    false,
    1,
    0,
    2,
    '1',
    'true',
    'TRUE',
    'yes',
    'y',
    'on',
    'off',
    '0',
    '',
    null,
    undefined,
  ];

  // Random
  let randLength = $state(16);
  let randValues = $state<string[]>([]);
  function regenerate() {
    randValues = Array.from({ length: 4 }, () => randStr(randLength));
  }
  regenerate();

  // Time (milliseconds)
  const msSamples = [
    0,
    45_000,
    5 * 60_000,
    3 * 3_600_000,
    2 * 86_400_000,
    45 * 86_400_000,
    400 * 86_400_000,
    -90 * 60_000,
  ];
  const secondSamples = [0.3, 1, 1.5, 2.04, 15, 29.95];

  // Temporal + ticker
  const clock = createNowTicker(1000);
  const openedAt = Temporal.Now.instant();
  const inTwoHours = openedAt.add({ hours: 2 });
  const durationSamples = [
    Temporal.Duration.from({ seconds: 42 }),
    Temporal.Duration.from({ minutes: 1 }),
    Temporal.Duration.from({ hours: 5, minutes: 30 }),
    Temporal.Duration.from({ days: 3 }),
    Temporal.Duration.from({ months: 2, days: 10 }),
    Temporal.Duration.from({ years: -1 }),
  ];

  // Debounce
  let search = $state('');
  let keystrokes = $state(0);
  let debouncedCalls = $state(0);
  let debouncedValue = $state('');
  let pending = $state(false);
  const commitSearch = useDebounce((value: string) => {
    debouncedValue = value;
    debouncedCalls++;
    pending = false;
  }, 600);

  function onSearchInput() {
    keystrokes++;
    pending = true;
    commitSearch(search);
  }

  // Clipboard
  const clip = useClipboard({ resetDelay: 1500 });
  const hubToken = 'osh_' + randStr(24);

  // cn
  let cnActive = $state(true);
  let cnExamples = $derived([
    { input: "cn('px-2 py-1', 'px-4')", output: cn('px-2 py-1', 'px-4') },
    {
      input: "cn('text-sm text-red-500', 'text-blue-500')",
      output: cn('text-sm text-red-500', 'text-blue-500'),
    },
    {
      input: `cn('rounded', { 'bg-primary': active, hidden: !active })  // active=${cnActive}`,
      output: cn('rounded', { 'bg-primary': cnActive, hidden: !cnActive }),
    },
    {
      input: "cn(['p-2', ['m-1', 'p-6']], undefined, null)",
      output: cn(['p-2', ['m-1', 'p-6']], undefined, null),
    },
  ]);

  // Persisted state
  const counter = usePersistedState('playground-counter', 0);
  const sessionNote = usePersistedState('playground-note', 'hello', { storage: 'session' });

  // IsMobile
  const isMobile = new IsMobile();
  const isBelowXl = new IsMobile(1280);

  // Type guards
  const guardSamples: { label: string; value: unknown }[] = [
    { label: "'hello'", value: 'hello' },
    { label: "new String('boxed')", value: new String('boxed') },
    { label: "'@OpenShockOrg'", value: '@OpenShockOrg' },
    { label: '42', value: 42 },
    { label: 'NaN', value: NaN },
    { label: 'Infinity', value: Infinity },
    { label: 'true', value: true },
    { label: 'null', value: null },
    { label: 'undefined', value: undefined },
    { label: '{ a: 1 }', value: { a: 1 } },
    { label: '[1, 2]', value: [1, 2] },
    { label: 'new Date()', value: new Date() },
    { label: 'new ArrayBuffer(8)', value: new ArrayBuffer(8) },
  ];
  const basicGuards = {
    isString,
    isNumber,
    isBoolean,
    isObject,
    isStringOrNull,
    isDate,
    isArrayBuffer,
    isTwitterHandle,
  } as const;

  const hubJson: Record<string, unknown> = {
    name: 'Living room hub',
    note: null,
    rssi: -61,
    online: true,
    firmware: { version: '1.4.0' },
    tags: ['home', 'main'],
    mixed: ['a', 2],
  };
  const propGuards = {
    HasString,
    HasStringOrNull,
    HasNumber,
    HasBoolean,
    HasObject,
    HasStringArray,
  } as const;
  const propKeys = [...Object.keys(hubJson), 'missing'];
</script>

{#snippet bool(value: boolean)}
  <Badge variant={value ? 'default' : 'outline'}>{value}</Badge>
{/snippet}

{#snippet resultLine(result: ValidationResult | null)}
  {#if result === null}
    <span class="text-muted-foreground italic">null (nothing to show)</span>
  {:else}
    <span class={colorClass(result)}>
      {getValidationMessage(result) ?? (result.valid ? 'Valid' : 'Invalid')}
    </span>
  {/if}
{/snippet}

<PageHeader
  title="Utilities"
  subtitle="The non-visual half of svelte-core: validators, hashing and encoding helpers, time formatting, persisted state, hooks and type guards, each wired to a live input."
/>

<Demo
  title="i18n"
  description="baseLocale and locales come from the package's Paraglide runtime. initCoreI18n points it at the app's getLocale; pick a locale to see the validation messages below re-render (reset to English when you leave)."
  class="flex-col items-stretch"
>
  <div class="text-sm">
    baseLocale: <Code>{baseLocale}</Code> · {locales.length} locales · active:
    <Code>{locale}</Code>
  </div>
  <div class="flex flex-wrap gap-1.5">
    {#each locales as l (l)}
      <Button
        size="xs"
        variant={l === locale ? 'default' : 'outline'}
        onclick={() => selectLocale(l)}
      >
        {l}
      </Button>
    {/each}
  </div>
</Demo>

{#key locale}
  <Demo
    title="Email validation"
    description="isEmailAddress checks RFC length limits and shape; validateEmail also rejects + aliases and returns null for empty input."
    class="flex-col items-stretch"
  >
    <div class="grid max-w-md gap-2">
      <Label for="email">Email</Label>
      <Input
        id="email"
        bind:value={email}
        aria-invalid={emailResult?.valid === false}
        placeholder="you@example.com"
      />
      <div class="flex flex-wrap gap-1">
        {#each emailSamples as sample (sample)}
          <Button size="xs" variant="ghost" onclick={() => (email = sample)}>
            {sample || '(empty)'}
          </Button>
        {/each}
      </div>
    </div>
    <dl
      class="grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm wrap-anywhere"
    >
      <dt class="text-muted-foreground">isEmailAddress</dt>
      <dd>{@render bool(isEmailAddress(email))}</dd>
      <dt class="text-muted-foreground">validateEmail</dt>
      <dd><Code>{JSON.stringify(emailResult)}</Code></dd>
      <dt class="text-muted-foreground">getValidationMessage</dt>
      <dd>{@render resultLine(emailResult)}</dd>
    </dl>
  </Demo>

  <Demo
    title="Password validation & strength"
    description="validatePassword enforces 12-256 chars without edge whitespace; validatePasswordMatch compares the confirmation; getPasswordStrength maps calculateStringEntropy to a level and colour."
    class="grid gap-6 md:grid-cols-2"
  >
    <div class="grid gap-2">
      <Label for="pw">Password</Label>
      <Input id="pw" bind:value={password} aria-invalid={passwordResult?.valid === false} />
      <Label for="pw2">Confirm password</Label>
      <Input id="pw2" bind:value={passwordConfirm} aria-invalid={matchResult?.valid === false} />
      <div class="flex flex-wrap gap-1">
        <Button size="xs" variant="ghost" onclick={() => (password = 'short')}>too short</Button>
        <Button size="xs" variant="ghost" onclick={() => (password = '  padded password  ')}>
          edge whitespace
        </Button>
        <Button size="xs" variant="ghost" onclick={() => (password = ' '.repeat(14))}>
          only whitespace
        </Button>
        <Button size="xs" variant="ghost" onclick={() => (password = 'x'.repeat(300))}>
          too long
        </Button>
        <Button
          size="xs"
          variant="ghost"
          onclick={() => (password = passwordConfirm = 'Tr0ub4dor&3-Ext3nded!')}
        >
          valid + match
        </Button>
      </div>
    </div>
    <div class="space-y-3 text-sm">
      <div>
        <div class="mb-1 flex justify-between">
          <span>Strength: <span class={twTextColor[strength.color]}>{strength.level}</span></span>
          <span class="text-muted-foreground">{strength.percent.toFixed(0)}%</span>
        </div>
        <Progress value={strength.percent} />
      </div>
      <dl
        class="grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)] gap-x-4 gap-y-1 wrap-anywhere"
      >
        <dt class="text-muted-foreground">calculateStringEntropy</dt>
        <dd>{entropy.toFixed(1)} bits</dd>
        <dt class="text-muted-foreground">validatePassword</dt>
        <dd>{@render resultLine(passwordResult)}</dd>
        <dt class="text-muted-foreground">validatePasswordMatch</dt>
        <dd>{@render resultLine(matchResult)}</dd>
      </dl>
    </div>
  </Demo>

  <Demo
    title="getValidationMessage + GetValResColor"
    description="Every coded ValidationIssue resolved in the active locale, plus text results the app localized itself. Colour comes from GetValResColor (explicit color, else green/red) mapped through twTextColor."
    class="block"
  >
    <Table.Root>
      <Table.Header>
        <Table.Row>
          <Table.Head>Result</Table.Head>
          <Table.Head>Colour</Table.Head>
          <Table.Head>Message</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {#each allIssues as issue, i (i)}
          <Table.Row>
            <Table.Cell class="font-mono text-xs">{JSON.stringify(issue)}</Table.Cell>
            <Table.Cell>{GetValResColor(issue)}</Table.Cell>
            <Table.Cell>{@render resultLine(issue)}</Table.Cell>
          </Table.Row>
        {/each}
      </Table.Body>
    </Table.Root>
  </Demo>

  <Demo
    title="Pwned Passwords"
    description="checkPwnedCount hashes the password with SHA-1 locally and sends only the first 5 hex characters to api.pwnedpasswords.com (k-anonymity). The response lists every breached suffix sharing that prefix; the match happens in the browser, so the password never leaves it."
    class="flex-col items-stretch"
  >
    <form
      class="flex max-w-md gap-2"
      onsubmit={(e) => {
        e.preventDefault();
        checkPwned();
      }}
    >
      <Input type="password" bind:value={pwnedInput} placeholder="Password to check" />
      <Button type="submit" disabled={pwnedLoading || !pwnedInput}>
        <ShieldCheck />
        Check
      </Button>
    </form>
    {#if pwnedPrefix}
      <div class="text-sm">
        Sent to the API: <Code>/range/{pwnedPrefix}</Code>
      </div>
    {/if}
    {#if pwnedResult}
      <div class="text-sm">{@render resultLine(pwnedResult)}</div>
    {/if}
  </Demo>
{/key}

<Demo
  title="Hashing & encoding"
  description="EncodeString/DecodeString (UTF-8), md5, HashString/HashBuffer (Web Crypto) with ArrayBufferToHex, u8arrToBinstr/binstrToU8arr for base64 round trips, and escapeHtml."
  class="flex-col items-stretch"
>
  <Input bind:value={hashText} class="max-w-md" />
  <dl
    class="grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm wrap-anywhere"
  >
    <dt class="text-muted-foreground">EncodeString</dt>
    <dd class="font-mono text-xs">{bytes.length} bytes: [{Array.from(bytes).join(', ')}]</dd>
    <dt class="text-muted-foreground">md5</dt>
    <dd class="font-mono text-xs">{md5Hex}</dd>
    <dt class="text-muted-foreground">HashString SHA-1</dt>
    <dd class="font-mono text-xs">{sha1}</dd>
    <dt class="text-muted-foreground">HashString SHA-256</dt>
    <dd class="font-mono text-xs">{sha256}</dd>
    <dt class="text-muted-foreground">HashBuffer SHA-256</dt>
    <dd class="font-mono text-xs">
      {sha256ViaBuffer}
      {#if sha256ViaBuffer}{@render bool(sha256ViaBuffer === sha256)}{/if}
    </dd>
    <dt class="text-muted-foreground">ArrayBufferToHex</dt>
    <dd class="font-mono text-xs">{ArrayBufferToHex(bytes.buffer as ArrayBuffer)}</dd>
    <dt class="text-muted-foreground">base64 (btoa of u8arrToBinstr)</dt>
    <dd class="font-mono text-xs">{base64}</dd>
    <dt class="text-muted-foreground">round trip (binstrToU8arr of atob)</dt>
    <dd>{roundTrip} {@render bool(roundTrip === hashText)}</dd>
    <dt class="text-muted-foreground">escapeHtml</dt>
    <dd class="font-mono text-xs">{escapeHtml(hashText)}</dd>
    <dt class="text-muted-foreground">escapeHtml(null)</dt>
    <dd class="font-mono text-xs">{escapeHtml(null)}</dd>
  </dl>
  <div class="flex flex-wrap items-end gap-3 text-sm">
    <div class="grid gap-1">
      <Label for="hexnum">Number</Label>
      <Input id="hexnum" type="number" bind:value={hexNumber} class="w-36" />
    </div>
    <div class="grid gap-1">
      <Label for="hexpad">Pad</Label>
      <Input id="hexpad" type="number" min={0} max={16} bind:value={hexPad} class="w-20" />
    </div>
    <div>
      NumberToHexPadded: <Code>{NumberToHexPadded(hexNumber ?? 0, hexPad ?? 0)}</Code>
    </div>
  </div>
</Demo>

<Demo
  title="Math"
  description="clamp, lerp, invLerp, and getCircleX/getCircleY with the DegToRad/RadToDeg constants."
  class="grid gap-6 lg:grid-cols-2"
>
  <div class="space-y-2 text-sm">
    <Label for="mathval">Value (clamped to 0-100): {mathValue}</Label>
    <input
      id="mathval"
      type="range"
      min={-50}
      max={200}
      bind:value={mathValue}
      class="w-full accent-primary"
    />
    <dl class="grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)] gap-x-4 gap-y-1 wrap-anywhere">
      <dt class="text-muted-foreground">clamp(v, 0, 100)</dt>
      <dd>{clamped}</dd>
      <dt class="text-muted-foreground">invLerp(0, 100, clamped)</dt>
      <dd>{t.toFixed(2)}</dd>
      <dt class="text-muted-foreground">lerp(10, 30, t)</dt>
      <dd>{lerp(10, 30, t).toFixed(2)}</dd>
      <dt class="text-muted-foreground">DegToRad / RadToDeg</dt>
      <dd>{DegToRad.toFixed(5)} / {RadToDeg.toFixed(3)}</dd>
    </dl>
  </div>
  <div class="flex items-center gap-4 text-sm">
    <svg viewBox="-50 -50 100 100" class="size-32 shrink-0 text-primary">
      <circle r={radius} fill="none" class="stroke-border" stroke-width="1" />
      <line x1="0" y1="0" x2={pointX} y2={pointY} stroke="currentColor" stroke-width="1" />
      <circle cx={pointX} cy={pointY} r="4" fill="currentColor" />
    </svg>
    <div class="space-y-2">
      <Label for="deg">Angle: {degrees}° ({(degrees * DegToRad).toFixed(2)} rad)</Label>
      <input id="deg" type="range" min={0} max={360} bind:value={degrees} class="accent-primary" />
      <div>getCircleX: {pointX.toFixed(1)}</div>
      <div>getCircleY: {pointY.toFixed(1)}</div>
    </div>
  </div>
</Demo>

<Demo
  title="isTruthy"
  description="Coerces env-var and query-param style values to booleans."
  class="flex-col items-stretch"
>
  <div class="flex max-w-md items-center gap-2">
    <Input bind:value={truthyInput} />
    {@render bool(isTruthy(truthyInput))}
  </div>
  <div class="flex flex-wrap gap-2">
    {#each truthySamples as sample, i (i)}
      <div class="flex items-center gap-1 rounded-md border px-2 py-1 text-xs">
        <span class="font-mono">{typeof sample === 'string' ? `'${sample}'` : String(sample)}</span>
        {@render bool(isTruthy(sample))}
      </div>
    {/each}
  </div>
</Demo>

<Demo title="randStr" description="Alphanumeric random strings (crypto.getRandomValues).">
  <div class="grid gap-1">
    <Label for="randlen">Length</Label>
    <Input id="randlen" type="number" min={1} max={64} bind:value={randLength} class="w-24" />
  </div>
  <Button variant="outline" onclick={regenerate} class="self-end">
    <RefreshCw />
    Regenerate
  </Button>
  <ul class="w-full space-y-1 font-mono text-sm">
    {#each randValues as value, i (i)}
      <li>{value}</li>
    {/each}
  </ul>
</Demo>

<Demo
  title="Time (milliseconds)"
  description="durationToString / elapsedToString take plain millisecond numbers; formatDurationSeconds formats shocker durations."
  class="grid gap-6 md:grid-cols-2"
>
  <Table.Root>
    <Table.Header>
      <Table.Row>
        <Table.Head>ms</Table.Head>
        <Table.Head>durationToString</Table.Head>
        <Table.Head>elapsedToString</Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each msSamples as ms (ms)}
        <Table.Row>
          <Table.Cell class="font-mono text-xs">{ms}</Table.Cell>
          <Table.Cell>{durationToString(ms)}</Table.Cell>
          <Table.Cell>{elapsedToString(ms)}</Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
  <Table.Root>
    <Table.Header>
      <Table.Row>
        <Table.Head>seconds</Table.Head>
        <Table.Head>formatDurationSeconds</Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each secondSamples as s (s)}
        <Table.Row>
          <Table.Cell class="font-mono text-xs">{s}</Table.Cell>
          <Table.Cell>{formatDurationSeconds(s)}</Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</Demo>

<Demo
  title="Temporal & createNowTicker"
  description="durationBetween, formatDuration and formatElapsed work on Temporal values. createNowTicker(1000) re-reads the clock every second only while something renders clock.current."
  class="grid gap-6 md:grid-cols-2"
>
  <dl
    class="grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)] content-start gap-x-4 gap-y-1 text-sm wrap-anywhere"
  >
    <dt class="text-muted-foreground">clock.current</dt>
    <dd class="font-mono text-xs">{clock.current.toString({ smallestUnit: 'second' })}</dd>
    <dt class="text-muted-foreground">page opened</dt>
    <dd>{formatElapsed(durationBetween(clock.current, openedAt))}</dd>
    <dt class="text-muted-foreground">openedAt + 2h</dt>
    <dd>{formatElapsed(durationBetween(clock.current, inTwoHours))}</dd>
    <dt class="text-muted-foreground">open for</dt>
    <dd>{formatDuration(durationBetween(openedAt, clock.current))}</dd>
  </dl>
  <Table.Root>
    <Table.Header>
      <Table.Row>
        <Table.Head>Duration</Table.Head>
        <Table.Head>formatDuration</Table.Head>
        <Table.Head>formatElapsed</Table.Head>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each durationSamples as d (d.toString())}
        <Table.Row>
          <Table.Cell class="font-mono text-xs">{d.toString()}</Table.Cell>
          <Table.Cell>{formatDuration(d)}</Table.Cell>
          <Table.Cell>{formatElapsed(d)}</Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</Demo>

<Demo
  title="useDebounce"
  description="Calls fire 600 ms after the last keystroke. flush() runs the pending call now, cancel() drops it; useDebounce cancels automatically on unmount."
  class="flex-col items-stretch"
>
  <div class="flex max-w-xl flex-wrap gap-2">
    <Input
      bind:value={search}
      oninput={onSearchInput}
      placeholder="Type to search shockers..."
      class="max-w-xs"
    />
    <Button variant="outline" onclick={() => commitSearch.flush()} disabled={!pending}>
      flush()
    </Button>
    <Button
      variant="ghost"
      onclick={() => {
        commitSearch.cancel();
        pending = false;
      }}
      disabled={!pending}
    >
      cancel()
    </Button>
  </div>
  <div class="flex flex-wrap gap-4 text-sm">
    <span>Keystrokes: <strong>{keystrokes}</strong></span>
    <span>Debounced calls: <strong>{debouncedCalls}</strong></span>
    <span>Pending: {@render bool(pending)}</span>
    <span>Committed value: <Code>{debouncedValue || '(none)'}</Code></span>
  </div>
</Demo>

<Demo
  title="Clipboard"
  description="copyToClipboard is fire-and-forget with a toast; useClipboard adds a reactive copied flag that resets after resetDelay (1500 ms here)."
>
  <Button variant="outline" onclick={() => copyToClipboard('https://openshock.app')}>
    <Copy />
    copyToClipboard (default toast)
  </Button>
  <Button variant="outline" onclick={() => copyToClipboard('OpenShock', 'Custom success message!')}>
    <Copy />
    Custom message
  </Button>
  <div class="flex flex-wrap items-center gap-2">
    <Code>{hubToken}</Code>
    <Button
      size="icon-sm"
      variant={clip.copied ? 'default' : 'outline'}
      onclick={() => clip.copy(hubToken)}
      aria-label="Copy token"
    >
      {#if clip.copied}<Check />{:else}<Copy />{/if}
    </Button>
    <span class="text-sm text-muted-foreground">copied: {clip.copied}</span>
  </div>
</Demo>

<Demo
  title="cn (clsx + tailwind-merge)"
  description="Conditional classes with later Tailwind utilities winning conflicts."
  class="flex-col items-stretch"
>
  <label class="flex items-center gap-2 text-sm">
    <input type="checkbox" bind:checked={cnActive} class="accent-primary" />
    active
  </label>
  <Table.Root>
    <Table.Body>
      {#each cnExamples as ex, i (i)}
        <Table.Row>
          <Table.Cell class="font-mono text-xs">{ex.input}</Table.Cell>
          <Table.Cell class="font-mono text-xs">"{ex.output}"</Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</Demo>

<Demo
  title="PersistedState"
  description="When localStorage is available, the counter survives reloads and syncs across tabs. If the browser blocks storage or a save or reset fails, the change stays in memory only. Reloading or opening another tab may show the previous value."
>
  {#if mounted}
    <div class="flex items-center gap-2">
      <Button size="icon" variant="outline" onclick={() => counter.value--} aria-label="Decrement">
        <Minus />
      </Button>
      <span class="w-12 text-center text-2xl font-semibold tabular-nums">{counter.value}</span>
      <Button size="icon" variant="outline" onclick={() => counter.value++} aria-label="Increment">
        <Plus />
      </Button>
      <Button variant="ghost" onclick={() => counter.reset()}>
        <RotateCcw />
        reset() to {counter.defaultValue}
      </Button>
    </div>
    <div class="grid gap-1">
      <Label for="note">sessionStorage note (this tab only)</Label>
      <Input
        id="note"
        value={sessionNote.value}
        oninput={(e) => (sessionNote.value = e.currentTarget.value)}
        class="w-64"
      />
    </div>
  {/if}
</Demo>

<Demo
  title="Color scheme state"
  description="colorScheme is a PersistedState<ColorScheme> under the 'theme' key; setting it toggles the .dark class. System follows prefers-color-scheme and Dark Reader."
>
  {#if mounted}
    <ToggleGroup.Root
      type="single"
      variant="outline"
      value={colorScheme.value}
      onValueChange={(v) => {
        if (v) colorScheme.value = v as ColorScheme;
      }}
    >
      {#each Object.values(ColorScheme) as scheme (scheme)}
        <ToggleGroup.Item value={scheme}>{scheme}</ToggleGroup.Item>
      {/each}
    </ToggleGroup.Root>
    <dl
      class="grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm wrap-anywhere"
    >
      <dt class="text-muted-foreground">colorScheme.value</dt>
      <dd><Code>{colorScheme.value}</Code></dd>
      <dt class="text-muted-foreground">getDarkReaderState()</dt>
      <dd><Code>{JSON.stringify(darkReader)}</Code></dd>
    </dl>
  {/if}
</Demo>

<Demo
  title="IsMobile"
  description="A MediaQuery subclass; resize the window to watch it flip. Default breakpoint is 768px."
>
  <div class="text-sm">new IsMobile().current: {@render bool(isMobile.current)}</div>
  <div class="text-sm">new IsMobile(1280).current: {@render bool(isBelowXl.current)}</div>
</Demo>

<Demo
  title="Basic type guards"
  description="Runtime guards from @openshock/svelte-core/typeguards run against sample values."
  class="block overflow-x-auto"
>
  <Table.Root>
    <Table.Header>
      <Table.Row>
        <Table.Head>Value</Table.Head>
        {#each Object.keys(basicGuards) as name (name)}
          <Table.Head class="font-mono text-xs">{name}</Table.Head>
        {/each}
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each guardSamples as sample (sample.label)}
        <Table.Row>
          <Table.Cell class="font-mono text-xs">{sample.label}</Table.Cell>
          {#each Object.values(basicGuards) as guard, i (i)}
            <Table.Cell>{@render bool(guard(sample.value))}</Table.Cell>
          {/each}
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</Demo>

<Demo
  title="Property type guards"
  description="Has* guards narrow a parsed JSON object one key at a time."
  class="block space-y-3 overflow-x-auto"
>
  <Code>{JSON.stringify(hubJson)}</Code>
  <Table.Root>
    <Table.Header>
      <Table.Row>
        <Table.Head>Key</Table.Head>
        {#each Object.keys(propGuards) as name (name)}
          <Table.Head class="font-mono text-xs">{name}</Table.Head>
        {/each}
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each propKeys as key (key)}
        <Table.Row>
          <Table.Cell class="font-mono text-xs">{key}</Table.Cell>
          {#each Object.values(propGuards) as guard, i (i)}
            <Table.Cell>{@render bool(guard(hubJson, key))}</Table.Cell>
          {/each}
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</Demo>
