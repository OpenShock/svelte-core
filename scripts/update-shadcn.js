import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const UI_DIR = 'src/lib/components/ui';
const HOOKS_DIR = 'src/lib/hooks';

// Non-shadcn directories in ui/ to keep. Empty: ui/ holds only registry
// components; all custom components (stepper, multi-select-combobox, etc.) live
// under components/ instead, so the regen never touches them.
const EXCLUDE = [];

// Unwanted dependencies that the CLI tends to add
const UNWANTED_DEPS = ['mode-watcher'];

function run(command, options = {}) {
  execSync(command, { stdio: 'inherit', shell: true, ...options });
}

// The paths the regen deletes and the CLI recreates.
const REGEN_PATHS = [UI_DIR, path.join(HOOKS_DIR, 'is-mobile.svelte.ts')];

// A failure between the delete and the CLI's writes leaves ui/ empty, so the
// recovery is `git checkout`. That can only restore what was committed: refuse to
// run with local edits under REGEN_PATHS rather than risk eating them. The regen
// wants a clean slate anyway — its "review the git diff" workflow cannot tell
// generated output from edits that were already there.
function assertRegenPathsClean() {
  const dirty = execFileSync('git', ['status', '--porcelain', '--', ...REGEN_PATHS], {
    encoding: 'utf-8',
  }).trim();

  if (dirty) {
    console.error('Uncommitted changes in the paths this script regenerates:');
    console.error(dirty);
    console.error('\nCommit or stash them first.');
    process.exit(1);
  }
}

// Undo the delete. `git checkout` restores the tracked files; `git clean` drops
// whatever a partial CLI run left behind. Both are scoped to REGEN_PATHS, which
// assertRegenPathsClean() verified held nothing but committed content.
function restoreRegenPaths() {
  try {
    execFileSync('git', ['checkout', '--', ...REGEN_PATHS], { stdio: 'inherit' });
    execFileSync('git', ['clean', '-fdq', '--', ...REGEN_PATHS], { stdio: 'inherit' });
  } catch {
    console.error(
      `Restore failed. Recover manually with: git checkout -- ${REGEN_PATHS.join(' ')}`
    );
  }
}

assertRegenPathsClean();

// Collect shadcn component names
const components = fs
  .readdirSync(UI_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !EXCLUDE.includes(entry.name))
  .map((entry) => entry.name);

if (components.length === 0) {
  console.error('No shadcn components found to update.');
  process.exit(1);
}

// The names go into a shell command below.
const unsafe = components.filter((name) => !/^[a-z0-9-]+$/.test(name));
if (unsafe.length > 0) {
  console.error(`Unexpected directory names in ${UI_DIR}: ${unsafe.join(', ')}`);
  process.exit(1);
}

console.log(`Found ${components.length} shadcn components: ${components.join(' ')}`);

// Delete all shadcn component directories
console.log('Deleting shadcn components...');
for (const name of components) {
  fs.rmSync(path.join(UI_DIR, name), { recursive: true, force: true });
}
fs.rmSync(path.join(HOOKS_DIR, 'is-mobile.svelte.ts'), { force: true });

// Re-add all components. Past this point ui/ is empty, so a CLI failure (a stale
// components.json, an unreachable registry) has to put it back before bailing out
// — the later steps are safe to fail loudly, since by then there is regenerated
// output worth inspecting.
console.log('Re-adding components via shadcn CLI...');
try {
  run(`pnpm dlx shadcn-svelte@latest add --yes --overwrite ${components.join(' ')}`);
} catch (error) {
  console.error('\nshadcn CLI failed. Restoring the deleted components from git...');
  restoreRegenPaths();
  throw error;
}

// Remove unwanted dependencies
console.log('Cleaning up dependencies...');
const packageJson = fs.readFileSync('package.json', 'utf-8');
for (const dep of UNWANTED_DEPS) {
  if (packageJson.includes(`"${dep}"`)) {
    console.log(`  Removing unwanted dependency: ${dep}`);
    run(`pnpm remove ${dep}`);
  }
}

// On Windows, prettier rewriting hundreds of freshly generated files in a burst
// makes watchers (editor language servers, antivirus) briefly lock some of them,
// failing with `UNKNOWN: unknown error, open`. The lock clears within a second and
// a rerun only has to write the leftovers, so retry instead of failing.
function format() {
  for (let attempt = 1; ; attempt++) {
    try {
      run('pnpm run format');
      return;
    } catch (error) {
      if (attempt >= 3) throw error;
      console.log(`Formatting failed (attempt ${attempt}), retrying...`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000);
    }
  }
}

// Format to reduce diff noise
console.log('Formatting...');
format();

// Apply custom modifications
console.log('Applying custom modifications...');

// Patches run *after* `pnpm run format`, so match against the formatted output:
// 2-space indentation, single quotes (see .prettierrc). Patterns that assume tab
// indentation or double quotes silently no-op. A no-op almost always means the
// upstream registry changed and the customization is stale, so fail loudly rather
// than emit a broken file for `pnpm run check` to flag cryptically later.
function patch(filePath, replacements) {
  let source = fs.readFileSync(filePath, 'utf-8');
  for (const [pattern, replacement] of replacements) {
    const next = source.replace(pattern, replacement);
    if (next === source) {
      throw new Error(
        `Patch did not apply in ${filePath}: ${pattern}. The upstream shadcn component likely changed; update the patch.`
      );
    }
    source = next;
  }
  fs.writeFileSync(filePath, source);
}

// Sidebar: ease-in-out instead of ease-linear, and a slower 300ms collapse
patch(path.join(UI_DIR, 'sidebar/sidebar.svelte'), [
  [/duration-200 ease-linear/g, 'duration-300 ease-in-out'],
]);

// Sidebar menu: nova ships gap-0, which makes hover/active highlights touch
patch(path.join(UI_DIR, 'sidebar/sidebar-menu.svelte'), [[/\bgap-0\b/, 'gap-1']]);

// Sonner: source the theme from our own color-scheme store instead of
// mode-watcher. The shadcn registry imports `mode` from mode-watcher and uses
// `theme={mode.current}`; we swap both for our color-scheme state. Use the
// `@openshock/svelte-core` self-import (not `$lib`) so the specifier matches the
// rest of the CLI-generated components and resolves in consuming apps too — see
// the `exports` self-reference in package.json. `$lib` only exists inside a
// SvelteKit app build and would not resolve once the package is published.
patch(path.join(UI_DIR, 'sonner/sonner.svelte'), [
  [
    /^([ \t]*)import \{ mode \} from ['"]mode-watcher['"];/m,
    "$1import { colorScheme } from '@openshock/svelte-core/state/color-scheme-state.svelte.js';",
  ],
  [/theme=\{mode\.current\}/, 'theme={colorScheme.value}'],
]);

// Slider: add cursor-w-resize to the thumb
patch(path.join(UI_DIR, 'slider/slider.svelte'), [
  [
    /transition-\[color,box-shadow\] select-none/,
    'transition-[color,box-shadow] cursor-w-resize select-none',
  ],
]);

// Toggle group: the registry writes `--gap` with a template literal, which trips
// `svelte/prefer-attribute-interpolation`.
patch(path.join(UI_DIR, 'toggle-group/toggle-group.svelte'), [
  [/style=\{`--gap: \$\{spacing\}`\}/, 'style="--gap: {spacing}"'],
]);

// Chart tooltip: the registry carries `eslint-disable` comments for
// `@typescript-eslint/no-explicit-any`, but eslint.config.js never registers the
// typescript-eslint rules, so eslint errors on the unknown rule name. Strip them
// rather than widen the lint config, which would newly flag our `_`-prefixed
// placeholder params across the package.
patch(path.join(UI_DIR, 'chart/chart-tooltip.svelte'), [
  [/[ \t]*\/\/[ \t]*eslint-disable-next-line @typescript-eslint\/no-explicit-any\n/g, ''],
]);

// Security fixes for code scanning alerts in the registry's components: keep
// data out of raw CSS, and scope the sidebar cookie.
const SECURITY_PATCHES = {
  'chart/chart-style.svelte': [
    [
      '  const themeContents = $derived.by(() => {\n    if (!colorConfig || !colorConfig.length) return;\n',
      () =>
        '  // The result is raw CSS and ids, keys and colors may come from data, so\n  // anything that could end a declaration or rule is left out.\n  const SAFE_NAME = /^[\\p{L}\\p{N}_-]+$/u;\n  const UNSAFE_VALUE = /[;{}<>]|\\/\\*/;\n\n  const themeContents = $derived.by(() => {\n    if (!colorConfig || !colorConfig.length || !SAFE_NAME.test(id)) return;\n',
    ],
    [
      '        return color ? `\\t--color-${key}: ${color};` : null;',
      () =>
        '        const safe = color && SAFE_NAME.test(key) && !UNSAFE_VALUE.test(color);\n        return safe ? `\\t--color-${key}: ${color};` : null;',
    ],
  ],
  'chart/chart-tooltip.svelte': [
    [
      '                style="--color-bg: {indicatorColor}; --color-border: {indicatorColor};"\n',
      () =>
        '                style:--color-bg={indicatorColor}\n                style:--color-border={indicatorColor}\n',
    ],
  ],
  'sidebar/sidebar-provider.svelte': [
    [
      '      document.cookie = `${SIDEBAR_COOKIE_NAME}=${open}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;',
      () =>
        "      const secure = location.protocol === 'https:' ? '; Secure' : '';\n      document.cookie = `${SIDEBAR_COOKIE_NAME}=${open}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;",
    ],
  ],
};
for (const [file, replacements] of Object.entries(SECURITY_PATCHES)) {
  patch(path.join(UI_DIR, file), replacements);
}

// Phones: rows that do not fit scroll or wrap instead of widening the page.
const MOBILE_PATCHES = {
  'sidebar/sidebar-inset.svelte': [['w-full flex-1 flex-col', 'w-full min-w-0 flex-1 flex-col']],
  'tabs/tabs.svelte': [
    [
      "class={cn('group/tabs flex gap-2 data-horizontal:flex-col', className)}",
      "class={cn('group/tabs flex gap-2 max-sm:min-w-0 data-horizontal:flex-col', className)}",
    ],
  ],
  'tabs/tabs-list.svelte': [
    [
      "base: 'group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none',",
      "base: 'group/tabs-list relative no-scrollbar inline-flex w-fit items-center justify-center-safe rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none max-sm:max-w-full max-sm:group-data-horizontal/tabs:overflow-x-auto max-sm:group-data-horizontal/tabs:overflow-y-hidden',",
    ],
  ],
  'tabs/tabs-trigger.svelte': [
    [
      "'after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100',",
      "'after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 max-sm:group-data-horizontal/tabs:after:bottom-0 group-data-[variant=line]/tabs-list:data-active:after:opacity-100',",
    ],
  ],
  'toggle-group/toggle-group.svelte': [
    [
      "'group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-lg data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-vertical:flex-col data-vertical:items-stretch',",
      "'group/toggle-group relative no-scrollbar flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-lg data-[size=sm]:rounded-[min(var(--radius-md),10px)] max-sm:max-w-full max-sm:data-horizontal:-m-[3px] max-sm:data-horizontal:overflow-x-auto max-sm:data-horizontal:overflow-y-hidden max-sm:data-horizontal:p-[3px] data-vertical:flex-col data-vertical:items-stretch',",
    ],
  ],
  'pagination/pagination-content.svelte': [
    [
      "class={cn('flex items-center gap-0.5', className)}",
      "class={cn('flex flex-wrap items-center justify-center gap-0.5', className)}",
    ],
  ],
};
for (const [file, replacements] of Object.entries(MOBILE_PATCHES)) {
  patch(path.join(UI_DIR, file), replacements);
}

// i18n: the registry hardcodes English in a handful of places (sr-only labels,
// aria-labels, pagination text, default titles). Route each through this
// package's Paraglide catalog so consuming apps can translate them via
// `initCoreI18n()`. New literals after a registry update: add a key to
// messages/en.json and a row here. The patch() no-op check catches rows that
// stopped matching.
const M_IMPORT = "  import { m } from '@openshock/svelte-core/paraglide/messages.js';\n";
const importM = [/^<script lang="ts">\n/m, `$&${M_IMPORT}`];
const I18N_PATCHES = {
  'dialog/dialog-content.svelte': [
    [/<span class="sr-only">Close<\/span>/, '<span class="sr-only">{m.common_close()}</span>'],
  ],
  'dialog/dialog-footer.svelte': [[/>Close<\/Button>/, '>{m.common_close()}</Button>']],
  'sheet/sheet-content.svelte': [
    [/<span class="sr-only">Close<\/span>/, '<span class="sr-only">{m.common_close()}</span>'],
  ],
  'breadcrumb/breadcrumb.svelte': [
    [/aria-label="breadcrumb"/, 'aria-label={m.breadcrumb_label()}'],
  ],
  'breadcrumb/breadcrumb-ellipsis.svelte': [
    [/<span class="sr-only">More<\/span>/, '<span class="sr-only">{m.common_more()}</span>'],
  ],
  'pagination/pagination.svelte': [
    [/aria-label="pagination"/, 'aria-label={m.pagination_label()}'],
  ],
  'pagination/pagination-ellipsis.svelte': [
    [
      /<span class="sr-only">More pages<\/span>/,
      '<span class="sr-only">{m.pagination_more_pages()}</span>',
    ],
  ],
  'pagination/pagination-next.svelte': [
    [/aria-label="Go to next page"/, 'aria-label={m.pagination_go_to_next_page()}'],
    [/>Next<\/span>/, '>{m.common_next()}</span>'],
  ],
  'pagination/pagination-next-button.svelte': [
    [/aria-label="Go to next page"/, 'aria-label={m.pagination_go_to_next_page()}'],
    [/>Next<\/span>/, '>{m.common_next()}</span>'],
  ],
  'pagination/pagination-previous.svelte': [
    [/aria-label="Go to previous page"/, 'aria-label={m.pagination_go_to_previous_page()}'],
    [/>Previous<\/span>/, '>{m.common_previous()}</span>'],
  ],
  'pagination/pagination-prev-button.svelte': [
    [/aria-label="Go to previous page"/, 'aria-label={m.pagination_go_to_previous_page()}'],
    [/>Previous<\/span>/, '>{m.common_previous()}</span>'],
  ],
  'sidebar/sidebar.svelte': [
    [/<Sheet\.Title>Sidebar<\/Sheet\.Title>/, '<Sheet.Title>{m.sidebar_title()}</Sheet.Title>'],
    [
      /<Sheet\.Description>Displays the mobile sidebar\.<\/Sheet\.Description>/,
      '<Sheet.Description>{m.sidebar_mobile_description()}</Sheet.Description>',
    ],
  ],
  'sidebar/sidebar-trigger.svelte': [
    [
      /<span class="sr-only">Toggle Sidebar<\/span>/,
      '<span class="sr-only">{m.sidebar_toggle()}</span>',
    ],
  ],
  'sidebar/sidebar-rail.svelte': [[/="Toggle Sidebar"/g, '={m.sidebar_toggle()}']],
  'command/command-dialog.svelte': [
    [/title = 'Command Palette',/, 'title = m.command_palette_title(),'],
    [
      /description = 'Search for a command to run\.\.\.',/,
      'description = m.command_palette_description(),',
    ],
  ],
};
for (const [file, replacements] of Object.entries(I18N_PATCHES)) {
  patch(path.join(UI_DIR, file), [importM, ...replacements]);
}

// Upstream bug fixes. Only functional defects belong here, not cosmetic ones.
// Once upstream ships a fix the patch stops matching and fails, so drop it then.

// Command dialog: the sr-only Header/Title/Description sit outside Dialog.Content
// (so outside the portalled dialog), and restProps is spread onto both Dialog.Root
// and Command. Move the header into Content; give Root only its own callbacks.
patch(path.join(UI_DIR, 'command/command-dialog.svelte'), [
  [
    /^([ \t]*)\.\.\.restProps,?\n([ \t]*\}: WithoutChildrenOrChild<DialogPrimitive\.RootProps>)/m,
    '$1onOpenChange,\n$1onOpenChangeComplete,\n$1...restProps\n$2',
  ],
  [
    /<Dialog\.Root bind:open \{\.\.\.restProps\}>/,
    '<Dialog.Root bind:open {onOpenChange} {onOpenChangeComplete}>',
  ],
  [
    /(\n[ \t]*<Dialog\.Header class="sr-only">[\s\S]*?<\/Dialog\.Header>)(\n[ \t]*<Dialog\.Content\b[\s\S]*?\n[ \t]*>)/,
    (_, header, content) => content + header.replace(/\n/g, '\n  '),
  ],
]);

// Calendar captions: the dropdown layouts format their label from `placeholder`,
// so with numberOfMonths > 1 every month shows the first month's label.
for (const file of [
  'calendar/calendar-caption.svelte',
  'range-calendar/range-calendar-caption.svelte',
]) {
  patch(path.join(UI_DIR, file), [
    [
      /\{#if placeholder\}\n[ \t]*\{formatYear\(placeholder\)\}\n[ \t]*\{\/if\}/,
      '{formatYear(month)}',
    ],
    [
      /\{#if placeholder\}\n[ \t]*\{formatMonth\(placeholder\)\}\n[ \t]*\{\/if\}/,
      '{formatMonth(month)}',
    ],
  ]);
}

// Chart tooltip: a null series value reaches `item.value.toLocaleString()` and throws.
patch(path.join(UI_DIR, 'chart/chart-tooltip.svelte'), [
  [/\{#if item\.value !== undefined\}/, '{#if item.value != null}'],
]);

// Menubar checkbox item: disabled items don't look disabled (the radio item and
// dropdown-menu items carry data-disabled:opacity-50).
patch(path.join(UI_DIR, 'menubar/menubar-checkbox-item.svelte'), [
  [
    /data-disabled:pointer-events-none \[&_svg\]/,
    'data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]',
  ],
]);

// Final format and check
console.log('Final format...');
format();

// svelte-check caches generated .ts files per source file under
// .svelte-kit/.svelte-check and never prunes them. A component dropped from
// UI_DIR therefore keeps getting checked from the cache and fails on imports
// whose sources no longer exist, so wipe the cache before checking.
fs.rmSync(path.join('.svelte-kit', '.svelte-check'), { recursive: true, force: true });

console.log('Running checks...');
run('pnpm run check');

console.log('Done! Review the git diff before committing.');
