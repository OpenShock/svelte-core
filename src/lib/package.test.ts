import { describe, expect, it } from 'vitest';
import pkg from '../../package.json';
import readme from '../../README.md?raw';

// Vite globs instead of node:fs, as this package does not install Node's types.
const sources = import.meta.glob<string>(['/src/lib/**/*.{svelte,ts,css}', '!/**/*.test.*'], {
  query: '?raw',
  import: 'default',
});
const documents = import.meta.glob('/**/*.md', { query: '?raw' });

const exportsMap: Record<string, string | { default: string }> = pkg.exports;

/** Resolves a specifier of this package through `exports`, the way bundlers do. */
function resolveOwn(specifier: string): string | null {
  const subpath = '.' + specifier.slice(pkg.name.length);
  const entry = exportsMap[subpath];
  const target =
    entry === undefined
      ? exportsMap['./*'].toString().replace('*', subpath.slice(2))
      : typeof entry === 'string'
        ? entry
        : entry.default;
  return resolveFile(new URL(target, 'file:///').pathname, false);
}

function resolveFile(file: string, guessExtension = true): string | null {
  const candidates = [file, file.replace(/\.js$/, '.ts')];
  if (guessExtension) candidates.push(`${file}.ts`);
  return candidates.find((f) => f in sources) ?? null;
}

const isOwn = (specifier: string) => specifier === pkg.name || specifier.startsWith(`${pkg.name}/`);

describe('README', () => {
  it('only shows imports that resolve', () => {
    const specifiers = [...readme.matchAll(/(?:from|import) '([^']+)'/g)]
      .map((m) => m[1])
      .filter(isOwn);
    expect(specifiers.length).toBeGreaterThan(0);
    expect(specifiers.filter((s) => !resolveOwn(s))).toEqual([]);
  });

  it('only links documents that exist', () => {
    const links = [...readme.matchAll(/\]\((?!https?:)([^)#]+)\)/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((l) => !(`/${l}` in documents))).toEqual([]);
  });
});

/** Every third-party package reachable from a module through runtime imports. */
async function externalPackages(entry: string): Promise<Set<string>> {
  const packages = new Set<string>();
  const seen = new Set<string>();
  const queue = [`/src/lib/${entry}`];

  for (let file = queue.pop(); file; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    const source = await sources[file]();
    for (const match of source.matchAll(
      /^\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s+)?'([^']+)'/gm
    )) {
      const specifier = match[1];
      if (!isOwn(specifier) && !specifier.startsWith('.')) {
        packages.add(specifier.match(/^(@[^/]+\/)?[^/]+/)![0]);
        continue;
      }
      const resolved = isOwn(specifier)
        ? resolveOwn(specifier)
        : resolveFile(new URL(specifier, `file://${file}`).pathname);
      if (!resolved) throw new Error(`${file}: cannot resolve ${specifier}`);
      queue.push(resolved);
    }
  }
  return packages;
}

describe('optional peers', () => {
  const optional = Object.keys(pkg.peerDependenciesMeta);

  it('finds svelte-sonner where it is used', async () => {
    expect(await externalPackages('components/CopyInput.svelte')).toContain('svelte-sonner');
  });

  it.each(['Container', 'EmptyState', 'PageError', 'PageHeader', 'PageLoading'])(
    '%s needs none of them',
    async (name) => {
      const packages = await externalPackages(`components/${name}.svelte`);
      expect(optional.filter((p) => packages.has(p))).toEqual([]);
    }
  );

  it('the date-time picker only needs @internationalized/date', async () => {
    const packages = await externalPackages('components/datetime-picker/index.ts');
    expect(optional.filter((p) => packages.has(p))).toEqual(['@internationalized/date']);
  });
});
