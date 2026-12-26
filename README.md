# @openshock/svelte-core

Shared Svelte core for OpenShock frontends.

It owns the **shadcn-svelte component baseline**, the **design-system theme**, and a few dependency-light helpers that are common to both the cloud frontend and the firmware captive portal.

It is a plain Svelte component library (built with [`@sveltejs/package`](https://svelte.dev/docs/kit/packaging)), it does **not** depend on SvelteKit, so it works in any Vite + Svelte 5 app.

> **Where this lives:** the package is developed inside the OpenShock
> [Frontend](https://github.com/OpenShock/Frontend) repo as a git submodule at
> `packages/svelte-core`, where it's part of a [Turborepo](https://turbo.build)
> workspace and consumed via `workspace:*`. It is **also** published to npm for
> external consumers — both of the workflows below are supported.

## Install (external consumers)

```sh
pnpm i -D @openshock/svelte-core@latest
```

Peer dependencies (`svelte`, `bits-ui`, `tailwind-variants`, `tailwind-merge`, `clsx`, `@lucide/svelte`) are expected in the consuming app.

A few are optional and only needed if you use the component that pulls them in (

`@internationalized/date` → calendar/date-picker,

`svelte-sonner` → sonner, `CopyInput`, `LightSwitch`, and the `components` and `utils` barrels (use `utils/shadcn.js` for `cn` without it),

`layerchart` → chart,

`vaul-svelte` → drawer,

`temporal-polyfill` → the Temporal helpers, on runtimes without native `Temporal`

).

## Usage

Import the design-system theme once in your app's CSS, after Tailwind:

```css
@import 'tailwindcss';
@import 'tw-animate-css';
@import '@openshock/svelte-core/theme.css';
```

Then import components by subpath:

```svelte
<script lang="ts">
  import { Button } from '@openshock/svelte-core/components/ui/button';
  import { Toaster } from '@openshock/svelte-core/components/ui/sonner';
  import { cn } from '@openshock/svelte-core/utils/shadcn.js';
</script>

<!-- sonner takes its theme as a prop — inject your app's color scheme -->
<Toaster theme="system" />
<Button>Click me</Button>
```

## Develop

This package is consumed **from source** as a `workspace:*` dependency — its
`exports` point directly at `src/lib`, so there is no build step. Editing a file
here hot-reloads instantly in any consuming app's dev server. From the frontend
root just run:

```sh
pnpm dev          # frontend dev server; svelte-core source is compiled inline
```

Standalone in this package (showcase playground / isolated work):

```sh
pnpm install
pnpm dev          # showcase playground at src/routes
pnpm check        # svelte-check
```

### Updating shadcn components

The shadcn-svelte components are owned here. To pull registry updates and re-apply the
project customizations, run `pnpm run update-shadcn`. See
[`src/lib/components/ui/README.md`](src/lib/components/ui/README.md) for the list of
customizations.
