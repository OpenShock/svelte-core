import { paraglideVitePlugin } from '@inlang/paraglide-js';
import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    tailwindcss(),
    // Compiler options live in project.inlang/paraglide.config.ts, shared with the
    // `paraglide-js` CLI that `prepare` and `check` run.
    paraglideVitePlugin({ project: './project.inlang' }),
    sveltekit({
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
      },

      // SvelteKit 3 removed svelte.config.js, so all kit config lives here. These
      // are KitConfig keys flattened to the top level — they are not nested under a
      // `kit` key (sveltekit() splits known kit options out of this object itself).

      // adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
      // If your environment is not supported, or you settled on a specific environment, switch out the adapter.
      // See https://svelte.dev/docs/kit/adapters for more information about adapters.
      adapter: adapter(),

      // svelte-core is consumed (and consumes itself) by its own package name so
      // the same specifiers resolve in every app that pulls it in. That now resolves
      // through this package's own `exports` field rather than a `config.alias`
      // entry, which SvelteKit 3 deprecated in favour of subpath imports.
      preprocess: vitePreprocess(),
    }),
  ],
  test: {
    expect: { requireAssertions: true },
    projects: [
      {
        extends: './vite.config.ts',
        test: {
          name: 'server',
          environment: 'node',
          include: ['src/**/*.{test,spec}.{js,ts}'],
          exclude: ['src/**/*.svelte.{test,spec}.{js,ts}'],
        },
      },
      {
        extends: './vite.config.ts',
        // Resolve Svelte to its client build, so `mount` and effects work under jsdom.
        resolve: { conditions: ['browser', 'module', 'svelte', 'development', 'production'] },
        test: {
          name: 'dom',
          environment: 'jsdom',
          include: ['src/**/*.{test,spec}.svelte.{js,ts}', 'src/**/*.svelte.{test,spec}.{js,ts}'],
        },
      },
    ],
  },
});
