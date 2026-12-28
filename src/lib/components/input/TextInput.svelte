<script lang="ts">
  import { Input } from '@openshock/svelte-core/components/ui/input/index.js';
  import * as InputGroup from '@openshock/svelte-core/components/ui/input-group/index.js';
  import type { AnyComponent } from '@openshock/svelte-core/types/AnyComponent.js';
  import {
    GetValResColor,
    type ValidationResult,
  } from '@openshock/svelte-core/types/ValidationResult.js';
  import { getValidationMessage } from '@openshock/svelte-core/inputvalidation/validationMessage.js';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
  import { isSafeHref } from '@openshock/svelte-core/utils/url.js';
  import type { Snippet } from 'svelte';
  import type { ClipboardEventHandler, FocusEventHandler, FullAutoFill } from 'svelte/elements';
  import { Field, FieldLabel } from '@openshock/svelte-core/components/ui/field/index.js';
  import { twTextColor } from '@openshock/svelte-core/types/Tailwind.js';

  interface Props {
    type?: 'text' | 'email' | 'password' | 'search' | 'url';
    label?: string;
    labelSnippet?: Snippet<[string]>;
    placeholder?: string;
    autocomplete?: FullAutoFill;
    inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
    value: string;
    validationResult?: ValidationResult | null;
    Icon?: AnyComponent;
    after?: Snippet;
    popup?: Snippet;
    onblur?: FocusEventHandler<HTMLInputElement> | null;
    onpaste?: ClipboardEventHandler<HTMLInputElement> | null;
  }

  const id = $props.id();
  const validationId = id + '-validation';
  let {
    type = 'text',
    label,
    labelSnippet,
    placeholder,
    autocomplete,
    inputmode,
    value = $bindable(),
    validationResult,
    Icon,
    after,
    popup,
    onblur,
    onpaste,
  }: Props = $props();

  const validationMessage = $derived(
    validationResult ? getValidationMessage(validationResult) : undefined
  );
</script>

<Field class="gap-2">
  {#if labelSnippet}
    {@render labelSnippet(id)}
  {/if}

  {#if label}
    <FieldLabel for={id}>{label}</FieldLabel>
  {/if}

  <div class="relative flex grow flex-row items-center gap-2">
    {#if Icon}
      <Icon />
    {/if}
    {#if after}
      <InputGroup.Root class="grow">
        <InputGroup.Input
          {id}
          {type}
          title={label}
          {placeholder}
          {autocomplete}
          {inputmode}
          bind:value
          {onblur}
          {onpaste}
          aria-invalid={validationResult ? !validationResult.valid : undefined}
          aria-describedby={validationMessage ? validationId : undefined}
        />
        <InputGroup.Addon align="inline-end">
          {@render after()}
        </InputGroup.Addon>
      </InputGroup.Root>
    {:else}
      <Input
        {id}
        {type}
        class="grow"
        title={label}
        {placeholder}
        {autocomplete}
        {inputmode}
        bind:value
        {onblur}
        {onpaste}
        aria-invalid={validationResult ? !validationResult.valid : undefined}
        aria-describedby={validationMessage ? validationId : undefined}
      />
    {/if}
    {#if popup}
      <div
        class="absolute top-full left-0 z-10 mt-1 w-full rounded-md border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800"
        role="tooltip"
      >
        {@render popup()}
      </div>
    {/if}
  </div>
  {#if validationResult && validationMessage}
    <p
      id={validationId}
      class={cn('-mt-2! mb-2 h-4 truncate text-xs', twTextColor[GetValResColor(validationResult)])}
      role="status"
      aria-atomic="true"
      aria-live="polite"
    >
      {validationMessage}
      {#if validationResult.link && isSafeHref(validationResult.link.href)}
        <!-- This must not be resolved, it in some cases points to external websites (HaveIBeenPwned) -->
        <a
          href={validationResult.link.href}
          target="_blank"
          rel="noreferrer"
          class="text-blue-500 underline"
        >
          {validationResult.link.text}
        </a>
      {/if}
    </p>
  {:else}
    <div class="-mt-2! mb-2 h-4" aria-hidden="true"></div>
  {/if}
</Field>
