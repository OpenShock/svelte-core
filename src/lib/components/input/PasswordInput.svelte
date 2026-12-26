<script lang="ts">
  import { m } from '@openshock/svelte-core/paraglide/messages.js';
  import { Eye, EyeOff } from '@lucide/svelte';
  import { checkPwnedCount } from '@openshock/svelte-core/api/pwnedPasswords.js';
  import TextInput from '@openshock/svelte-core/components/input/TextInput.svelte';
  import { Button } from '@openshock/svelte-core/components/ui/button/index.js';
  import { validatePassword } from '@openshock/svelte-core/inputvalidation/passwordValidator.js';
  import type { AnyComponent } from '@openshock/svelte-core/types/AnyComponent.js';
  import type { ValidationResult } from '@openshock/svelte-core/types/ValidationResult.js';
  import { useDebounce } from '@openshock/svelte-core/utils/debounce.js';
  import { onDestroy, type Snippet } from 'svelte';
  import type { FullAutoFill } from 'svelte/elements';
  import PasswordStrengthMeter from './impl/PasswordStrengthMeter.svelte';
  import { FieldLabel } from '@openshock/svelte-core/components/ui/field/index.js';

  interface Props {
    label: string;
    placeholder?: string;
    autocomplete?: FullAutoFill;
    value: string;
    valueShown?: boolean;
    valid?: boolean;
    validate?: boolean | 'string' | 'pwned' | ValidationResult | null;
    showStrengthMeter?: boolean;
    Icon?: AnyComponent;
    /** When set, shows a "Forgot your password?" link pointing here. */
    forgotHref?: string;
    /** Called if the have-i-been-pwned lookup fails (the check is non-blocking). */
    onPwnedCheckError?: (error: unknown) => void;
  }

  let {
    label,
    placeholder,
    autocomplete = 'current-password',
    value = $bindable(),
    valueShown = $bindable(false),
    valid = $bindable(false),
    validate = false,
    showStrengthMeter = false,
    Icon,
    forgotHref,
    onPwnedCheckError,
  }: Props = $props();

  let validationResult = $state<ValidationResult | null>(null);

  // Bumped on every change, so a lookup for an earlier value cannot overwrite the current result.
  let lookupGeneration = 0;

  const requestHIBP = useDebounce(async (str: string, generation: number) => {
    try {
      const pwnedCount = await checkPwnedCount(str);
      if (generation !== lookupGeneration) return;
      if (pwnedCount > 0) {
        validationResult = {
          valid: false,
          code: 'password_pwned',
          count: pwnedCount,
          link: {
            text: m.password_pwned_whats_this(),
            href: 'https://haveibeenpwned.com/Passwords',
          },
        };
      } else {
        validationResult = { valid: true };
      }
    } catch (error) {
      if (generation !== lookupGeneration) return;
      onPwnedCheckError?.(error);
      // Don't block submit if the pwned check fails
      validationResult = { valid: true };
    }
  }, 500);

  function checkHIBP(str: string) {
    validationResult = { valid: false, code: 'password_checking' };
    requestHIBP(str, lookupGeneration);
  }

  function cancelHIBP() {
    lookupGeneration++;
    requestHIBP.cancel();
  }

  $effect(() => {
    if (validate === true || validate === 'string') {
      // Do basic password validation
      const valres = validatePassword(value);
      if (valres?.valid) {
        // Basic validation passed, check if the password has been pwned
        checkHIBP(value);
      } else {
        // Basic validation failed, return the failed validation result
        validationResult = valres;
      }
    } else if (validate === 'pwned') {
      if (value) {
        checkHIBP(value);
      } else {
        validationResult = null;
      }
    } else if (validate === false) {
      // Only if validate is set to false will the password be considered valid
      validationResult = { valid: validate === false };
    } else {
      // If validate is a ValidationResult object, use it as the validation result
      validationResult = validate;
    }

    return cancelHIBP;
  });

  $effect(() => {
    valid = validationResult?.valid ?? false;
  });

  // Logic to hide the popup after 3 seconds of inactivity
  let showPopup = $state(false);
  let typingTimeout: ReturnType<typeof setTimeout> | null = null;
  $effect(() => {
    // If value is not empty, set isTyping to true, then start a timeout to set it to false after 3 seconds
    if (showStrengthMeter && value.length) {
      showPopup = true;
      if (typingTimeout) clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => {
        showPopup = false;
      }, 500);
    } else {
      // If value is empty, set isTyping to false
      showPopup = false;
    }
  });
  onDestroy(() => {
    if (typingTimeout) clearTimeout(typingTimeout);
  });
</script>

{#snippet popup()}
  <PasswordStrengthMeter password={value} />
{/snippet}

<TextInput
  type={valueShown ? 'text' : 'password'}
  {placeholder}
  {autocomplete}
  bind:value
  {validationResult}
  {Icon}
  onblur={() => (showPopup = false)}
  popup={showPopup ? (popup as Snippet) : undefined}
>
  {#snippet labelSnippet(id: string)}
    <div class="flex items-center">
      <FieldLabel for={id}>{label}</FieldLabel>
      {#if forgotHref}
        <a href={forgotHref} class="ms-auto text-sm underline-offset-4 hover:underline">
          {m.password_forgot()}
        </a>
      {/if}
    </div>
  {/snippet}
  {#snippet after()}
    <Button
      type="button"
      class="h-7 w-7 cursor-pointer"
      onclick={() => (valueShown = !valueShown)}
      variant="ghost"
      size="icon"
      title={valueShown ? m.password_hide() : m.password_show()}
      aria-pressed={valueShown}
    >
      {#if valueShown}
        <EyeOff />
      {:else}
        <Eye />
      {/if}
    </Button>
  {/snippet}
</TextInput>
