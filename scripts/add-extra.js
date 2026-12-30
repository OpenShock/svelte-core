// Adds or updates components from https://www.shadcn-svelte-extras.com, e.g.
//   pnpm add-extra star-rating
//
// The shadcn CLI can install these too, but it overwrites our ui/ components with
// the ones extras was built on, puts the result in ui/ (which `update-shadcn` can
// only refill from the official registry) and leaves imports that don't resolve
// here. This only writes files that belong to the extra itself.
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const REGISTRY = 'https://www.shadcn-svelte-extras.com/r';
const PACKAGE = '@openshock/svelte-core';
const LIB_DIR = 'src/lib';
const LICENSE = fs.readFileSync(
  path.join(import.meta.dirname, 'shadcn-svelte-extras.LICENSE'),
  'utf-8'
);
const LICENSE_HEADER = `From shadcn-svelte-extras (${REGISTRY.slice(0, -2)})\n\n${LICENSE.trim()}`;

// Where each kind of file goes. Not components/ui: that belongs to update-shadcn.
const DIRS = {
  'registry:ui': 'components',
  'registry:component': 'components',
  'registry:hook': 'hooks',
  'registry:lib': 'utils',
};

class UsageError extends Error {}

/** @param {string} name */
async function fetchItem(name) {
  const response = await fetch(`${REGISTRY}/${name}.json`);
  if (response.status === 404) throw new UsageError(`There is no extra called "${name}".`);
  if (!response.ok) throw new Error(`${response.url} answered ${response.status}.`);
  const item = await response.json();
  // If a component and its state are both called x, svelte-check mixes up
  // x.svelte.ts and the types it generates for x.svelte.
  const targets = new Set(item.files.map((file) => file.target));
  const files = item.files.map(({ type, target, content }) => {
    if (!DIRS[type]) throw new Error(`${name} has a file of the unknown type ${type}.`);
    const clash = target.endsWith('.svelte.ts') && targets.has(target.slice(0, -'.ts'.length));
    const renamed = clash ? target.replace(/\.svelte\.ts$/, '-state.svelte.ts') : target;
    const file = path.posix.join(DIRS[type], renamed);
    if (!file.startsWith(`${DIRS[type]}/`)) throw new Error(`${name} has a bad path: ${target}`);
    // Our eslint config doesn't have these rules, and rejects comments about unknown ones.
    const lintComments =
      /^[ \t]*(\/\/|<!--|\/\*)[ \t]*eslint-disable-next-line @typescript-eslint\/.*\n/gm;
    return { target, file, content: content.replace(lintComments, '') };
  });
  const parents = files.map(({ target, file }) =>
    target.includes('/') ? path.posix.dirname(file) : null
  );
  return {
    name,
    files,
    dir: parents.find(Boolean) ?? null,
    dependencies: [...(item.dependencies ?? []), ...(item.devDependencies ?? [])],
    extras: (item.registryDependencies ?? [])
      .map((dependency) => dependency.replace(/^\.\/|\.json$/g, ''))
      // These come from shadcn-svelte itself, so we have our own.
      .filter((dependency) => dependency !== 'utils' && !dependency.startsWith('shadcn-svelte-')),
  };
}

/** Whether an earlier run put it there, as opposed to a component of our own. */
function isExtra(item) {
  if (item.dir) return fs.existsSync(path.join(LIB_DIR, item.dir, 'LICENSE'));
  return fs
    .readFileSync(path.join(LIB_DIR, item.files[0].file), 'utf-8')
    .includes(LICENSE_HEADER.split('\n')[0]);
}

const exists = (item) => fs.existsSync(path.join(LIB_DIR, item.dir ?? item.files[0].file));

/** Points the imports of a file at this package. */
function rewriteImports({ target, content }, item, items) {
  const toImport = (file) => file.replace(/\.ts$/, '.js');
  return content.replace(
    /(\bfrom\s*|\bimport\s*\(?\s*)(['"])([#$.][^'"]*)\2/g,
    (match, keyword, quote, specifier) => {
      const isRelative = specifier.startsWith('.');
      if (!isRelative && !specifier.startsWith('#lib/')) {
        throw new UsageError(
          `${item.name} imports ${specifier}, which only exists in SvelteKit apps.`
        );
      }
      if (specifier === '#lib/utils.ts') {
        return `${keyword}${quote}${PACKAGE}/utils/shadcn.js${quote}`;
      }

      // An extra, wherever upstream keeps it, or else one of our ui components.
      const wanted = isRelative
        ? path.posix.join(path.posix.dirname(target), specifier)
        : specifier.replace(/^#lib\/(components\/ui|[^/]+)\//, '').replace(/\.js$/, '.ts');
      const source = items.flatMap((other) => other.files).find((file) => file.target === wanted);
      if (isRelative && item.files.includes(source)) {
        // Files of one extra stay next to each other, but may have been renamed.
        const imported = path.posix.join(
          path.posix.dirname(specifier),
          path.posix.basename(source.file)
        );
        return `${keyword}${quote}${toImport(imported.startsWith('.') ? imported : `./${imported}`)}${quote}`;
      }
      const file = source?.file ?? `components/ui/${wanted}`;
      if (!source && !fs.existsSync(path.join(LIB_DIR, file))) {
        throw new UsageError(
          `${item.name} needs ${file}. If it is a shadcn-svelte component, add it first with\n` +
            `  pnpm dlx shadcn-svelte@latest add ${wanted.split('/')[0]}`
        );
      }
      return `${keyword}${quote}${PACKAGE}/${toImport(file)}${quote}`;
    }
  );
}

function withLicense({ file, content }) {
  if (file.endsWith('.svelte')) return `<!--\n${LICENSE_HEADER}\n-->\n${content}`;
  return `/*\n${LICENSE_HEADER}\n*/\n${content}`;
}

/** Makes a component importable by its folder, like the others. */
function addExports(items) {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf-8'));
  const entries = Object.entries(packageJson.exports);
  for (const { dir, files } of items) {
    const key = `./${dir}`;
    if (!dir || packageJson.exports[key] || !files.some(({ file }) => file === `${dir}/index.ts`)) {
      continue;
    }
    const isAfter = ([other]) => other.startsWith('./components/') && other > key;
    const next = entries.findIndex(isAfter);
    const last = entries.findLastIndex(([other]) => other.startsWith('./components')) + 1;
    entries.splice(next === -1 ? last : next, 0, [key, `./${LIB_DIR}/${dir}/index.ts`]);
  }
  packageJson.exports = Object.fromEntries(entries);
  fs.writeFileSync('package.json', `${JSON.stringify(packageJson, null, '\t')}\n`);
  return packageJson;
}

/** The npm packages the files import but package.json doesn't have, with their version. */
function findMissingPackages(outputs, items, packageJson) {
  const known = { ...packageJson.peerDependencies, ...packageJson.devDependencies };
  const missing = new Set();
  for (const { content } of outputs) {
    for (const [, specifier] of content.matchAll(
      /\b(?:from|import)\s*\(?\s*['"]([^'".][^'"]*)['"]/g
    )) {
      const name = specifier.match(/^(@[^/]+\/)?[^/]+/)[0];
      if (name === PACKAGE || known[name]) continue;
      const versioned = items
        .flatMap((item) => item.dependencies)
        .find((d) => d.startsWith(`${name}@`));
      missing.add(versioned ?? name);
    }
  }
  return [...missing];
}

async function main(names) {
  if (names.length === 0 || names.some((name) => !/^[a-z0-9-]+$/.test(name))) {
    throw new UsageError(
      'Usage: pnpm add-extra <name>...\nNames are listed on https://www.shadcn-svelte-extras.com'
    );
  }

  // What was asked for, then the extras those need. Everything is fetched and
  // converted before the first write, so a failure changes nothing.
  const items = [];
  const queue = [...names];
  for (let name = queue.shift(); name; name = queue.shift()) {
    if (items.some((item) => item.name === name)) continue;
    const item = await fetchItem(name);
    items.push(item);
    queue.push(...item.extras);
  }

  const toWrite = items.filter((item) => {
    if (!exists(item)) return true;
    if (!isExtra(item)) {
      throw new UsageError(
        `${LIB_DIR}/${item.dir ?? item.files[0].file} already exists and isn't from shadcn-svelte-extras.`
      );
    }
    // Leave the ones we already have, and maybe changed, unless asked to update them.
    return names.includes(item.name);
  });

  const outputs = toWrite.flatMap((item) => {
    const files = item.files.map((file) => ({
      file: file.file,
      content: rewriteImports(file, item, items),
    }));
    if (!item.dir) return files.map((file) => ({ ...file, content: withLicense(file) }));
    return [...files, { file: `${item.dir}/LICENSE`, content: LICENSE }];
  });
  const written = outputs.map(({ file }) => path.join(LIB_DIR, file));

  // An update overwrites our own changes. That is fine as long as git has them.
  const dirty = execFileSync('git', ['status', '--porcelain', '--', ...written, 'package.json'], {
    encoding: 'utf-8',
  }).trimEnd();
  if (dirty) throw new UsageError(`Commit or stash these first:\n${dirty}`);

  for (const { file, content } of outputs) {
    const target = path.join(LIB_DIR, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  const packageJson = addExports(toWrite);

  const sources = written.filter((file) => !file.endsWith('LICENSE'));
  execFileSync(
    process.execPath,
    [
      'node_modules/prettier/bin/prettier.cjs',
      '--write',
      '--log-level=warn',
      'package.json',
      ...sources,
    ],
    { stdio: 'inherit' }
  );

  console.log(`Added or updated: ${toWrite.map((item) => item.name).join(', ')}`);
  const kept = items.filter((item) => !toWrite.includes(item)).map((item) => item.name);
  if (kept.length > 0) console.log(`Already here, not touched: ${kept.join(', ')}`);
  for (const { dir } of toWrite) {
    if (!dir) continue;
    const own = fs
      .readdirSync(path.join(LIB_DIR, dir))
      .filter((file) => !outputs.some((output) => output.file === `${dir}/${file}`));
    if (own.length > 0) console.log(`In ${dir}, but not upstream: ${own.join(', ')}`);
  }

  const missing = findMissingPackages(outputs, items, packageJson);
  if (missing.length > 0) {
    console.log(
      `\nThis needs new packages. Either rewrite the code to do without them, or run\n` +
        `  pnpm add -D ${missing.join(' ')}\n` +
        `and add them to peerDependencies too. Then run pnpm check and pnpm lint.`
    );
    return;
  }

  // Both, even if the first one fails: the files stay, to be fixed by hand.
  console.log('Checking...');
  for (const command of ['pnpm run check', 'pnpm run lint']) {
    try {
      execSync(command, { stdio: 'inherit' });
    } catch {
      console.error(`\n"${command}" failed. The files are in place, so fix them by hand.`);
      process.exitCode = 1;
    }
  }
  console.log('Review the git diff before committing. Texts are still hardcoded English.');
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof UsageError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
