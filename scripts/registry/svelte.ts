// Builds the shadcn-svelte registry (apps/web/public/r/svelte) from the
// Svelte packages. Each item mirrors the React item of the same name: its
// title, description, CSS files and theme come from the React item, and its
// code from the Svelte package, with preset slots inlined.
//
// Items install under the user's `components` alias, at the same paths as the
// React items (`editor/…`, `block-editor/…`, `extensions/<name>/…`,
// `static-renderer/…`, `templates/<name>/…`). Components use relative imports
// only. Templates import the other items through their packages
// (`@editorcn/editor-svelte`, …) and shadcn-svelte components through
// `$lib/components/ui/…`; those become the CLI's `$COMPONENTS$`, `$UI$` and
// `$UTILS$` placeholders, and the items they name become registry
// dependencies.

import {
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, posix, relative, resolve } from "node:path";

import ts from "typescript";

import {
  defaultPreset,
  inlinePresetClasses,
  loadPreset,
  presetNames,
} from "../presets.ts";
import {
  homepage,
  ignoredFiles,
  outDir,
  presetsDir,
  ranges,
} from "./config.ts";
import { parseDependency } from "./dependencies.ts";
import { discover, readText, root, toPosix } from "./discover.ts";
import { mergeThemes, readTheme } from "./theme.ts";
import { transform } from "./transform.ts";
import type { CssRules, Item } from "./types.ts";

export const svelteDir = "svelte";

const itemSchema = "https://shadcn-svelte.com/schema/registry-item.json";
const catalogSchema = "https://shadcn-svelte.com/schema/registry.json";

// Where the Svelte registry is served: this repository's committed output.
export const svelteRegistryBase = `https://raw.githubusercontent.com/deepflowteam/editorcn/main/${outDir}/${svelteDir}`;

export const svelteRegistryUrl = (name: string, preset?: string) =>
  preset
    ? `${svelteRegistryBase}/${presetsDir}/${preset}/${name}.json`
    : `${svelteRegistryBase}/${name}.json`;

// Versions for packages only the Svelte items use. Everything else comes from
// the React build's `ranges`.
const svelteRanges: Record<string, string> = {
  "@lucide/svelte": ">=1.0.0 <2.0.0",
  "@tiptap/extension-bubble-menu": ">=3.0.0 <4",
  "@tiptap/y-tiptap": "^3.0.2",
  "bits-ui": "^2.0.0",
  "tailwind-variants": ">=3.2.2 <5",
  "y-protocols": "^1.0.6",
};

// Packages an item needs but never imports: peers of its dependencies, which
// not every package manager installs.
const svelteExtras: Record<string, string[]> = {
  collaboration: ["@tiptap/y-tiptap", "y-protocols"],
};

// The React items' extra dependencies that make no sense for Svelte.
const reactOnly = [
  /^react(-dom)?$/,
  /^@tiptap\/react$/,
  /^@tiptap\/extension-drag-handle-react$/,
  /^lucide-react$/,
  /^@base-ui\//,
  /^radix-ui$/,
  /^@radix-ui\//,
  /^class-variance-authority$/,
];

// Imports a SvelteKit project already has.
const scaffold = [/^svelte(\/|$)/, /^\$app\//, /^\$env\//];

const ignoredDirs = new Set(["__tests__", "fixtures", "test-utils"]);

// Item packages that templates import, and the item each one installs as.
const itemPackages: Record<string, string> = {
  "@editorcn/block-editor-svelte": "block-editor",
  "@editorcn/editor-svelte": "editor",
  "@editorcn/static-renderer-svelte": "static-renderer",
};

interface ProjectImport {
  /** The import as the shadcn-svelte CLI expects it. */
  path: string;
  /** An editorcn item the import needs. */
  item?: string;
  /** A shadcn-svelte component the import needs. */
  ui?: string;
}

const itemPackagePattern =
  /^(@editorcn\/(?:block-editor|editor|static-renderer)-svelte)(\/.+)?$/;
const extensionPattern = /^@editorcn\/extensions-svelte\/([a-z0-9-]+)(\/.+)?$/;
const uiPattern = /^\$lib\/components\/ui\/([a-z0-9-]+)(\/.+)?$/;
const utilsPattern = /^\$lib\/utils(\.js|\.ts)?$/;

/** Maps a template's package or `$lib` import to its installed path. */
export const projectImport = (specifier: string): ProjectImport | undefined => {
  const pkg = itemPackagePattern.exec(specifier);
  if (pkg) {
    const [, name = "", rest] = pkg;
    const item = itemPackages[name] ?? "";
    return { item, path: `$COMPONENTS$/${item}${rest ?? "/index.js"}` };
  }
  const extension = extensionPattern.exec(specifier);
  if (extension) {
    const [, item = "", rest] = extension;
    return {
      item,
      path: `$COMPONENTS$/extensions/${item}${rest ?? "/index.js"}`,
    };
  }
  const ui = uiPattern.exec(specifier);
  if (ui) {
    const [, name = "", rest] = ui;
    return { path: `$UI$/${name}${rest ?? "/index.js"}`, ui: name };
  }
  if (utilsPattern.test(specifier)) {
    return { path: "$UTILS$.js" };
  }
  if (specifier.startsWith("$lib") || specifier.startsWith("@editorcn/")) {
    throw new Error(
      `"${specifier}" has no install path. Import editorcn items through their package or shadcn-svelte components through $lib/components/ui.`
    );
  }
  return undefined;
};

const importStatement = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])([^"'\n]+)\2/g;

/** Rewrites project imports, returning the items and components they need. */
const rewriteImports = (content: string, label: string) => {
  const items = new Set<string>();
  const ui = new Set<string>();
  const rewritten = content.replaceAll(
    importStatement,
    (statement, keyword: string, quote: string, specifier: string) => {
      let target: ProjectImport | undefined;
      try {
        target = projectImport(specifier);
      } catch (error) {
        throw new Error(`${label}: ${(error as Error).message}`, {
          cause: error,
        });
      }
      if (!target) {
        return statement;
      }
      if (target.item) {
        items.add(target.item);
      }
      if (target.ui) {
        ui.add(target.ui);
      }
      return `${keyword}${quote}${target.path}${quote}`;
    }
  );
  return { content: rewritten, items, ui };
};

interface SvelteSourceItem {
  /** The React item this one mirrors. */
  name: string;
  /** Where the item installs, under the user's components alias. */
  home: string;
  /** The Svelte source folder of the item's own files. */
  dir: string;
  /** Shared folders, like the React extensions' core/ and ui/. */
  shared?: { dir: string; home: string; include: "all" | "imported" }[];
}

const extensionsDir = resolve(root, "packages/extensions-svelte/src");
const templatesDir = resolve(root, "packages/templates-svelte/src");

// Template folders; `lib` holds the vendored shadcn-svelte components.
const templateNames = () =>
  existsSync(templatesDir)
    ? readdirSync(templatesDir, { withFileTypes: true })
        .filter(
          (entry) =>
            entry.isDirectory() &&
            entry.name !== "lib" &&
            !ignoredDirs.has(entry.name)
        )
        .map((entry) => entry.name)
        .toSorted()
    : [];

const sharedExtensionDirs = [
  {
    dir: join(extensionsDir, "core"),
    home: "extensions/core",
    include: "all" as const,
  },
  {
    dir: join(extensionsDir, "ui"),
    home: "extensions/ui",
    include: "imported" as const,
  },
];

const sources = (): SvelteSourceItem[] => [
  {
    dir: resolve(root, "packages/editor-svelte/src"),
    home: "editor",
    name: "editor",
  },
  {
    dir: resolve(root, "packages/block-editor-svelte/src"),
    home: "block-editor",
    name: "block-editor",
  },
  ...readdirSync(extensionsDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        !["core", "ui"].includes(entry.name) &&
        !ignoredDirs.has(entry.name)
    )
    .map((entry) => ({
      dir: join(extensionsDir, entry.name),
      home: `extensions/${entry.name}`,
      name: entry.name,
      shared: sharedExtensionDirs,
    }))
    .toSorted((a, b) => a.name.localeCompare(b.name)),
  {
    dir: resolve(root, "packages/static-renderer-svelte/src"),
    home: "static-renderer",
    name: "static-renderer",
  },
  ...templateNames().map((name) => ({
    dir: join(templatesDir, name),
    home: `templates/${name}`,
    name,
  })),
];

const isIgnored = (name: string) =>
  ignoredDirs.has(name) ||
  name.endsWith(".d.ts") ||
  ignoredFiles.some((pattern) => pattern.test(name));

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => !isIgnored(entry.name))
    .flatMap((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? walk(path) : [path];
    });

const isCode = (path: string) => /\.(svelte|ts|js)$/.test(path);

const scriptBlocks = (content: string, path: string) =>
  path.endsWith(".svelte")
    ? [...content.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(
        ([, body = ""]) => body
      )
    : [content];

/** Every import specifier in a .ts or .svelte file. */
export const svelteImports = (content: string, path: string) =>
  scriptBlocks(content, path).flatMap((block) =>
    ts
      .preProcessFile(block, true, true)
      .importedFiles.map(({ fileName }) => fileName)
  );

const candidates = (base: string) => [
  base,
  `${base}.ts`,
  `${base}.js`,
  `${base}.svelte`,
  join(base, "index.ts"),
  join(base, "index.js"),
];

const resolveRelative = (from: string, specifier: string) => {
  const base = resolve(dirname(from), specifier);
  const match = candidates(base).find(
    (candidate) => existsSync(candidate) && statSync(candidate).isFile()
  );
  if (!match) {
    throw new Error(
      `${toPosix(relative(root, from))}: cannot resolve "${specifier}"`
    );
  }
  return match;
};

const isInside = (dir: string, path: string) => {
  const rel = relative(dir, path);
  return rel !== "" && !rel.startsWith("..");
};

interface SourceFile {
  /** Install path under the components alias. */
  path: string;
  source: string;
}

const collectFiles = (item: SvelteSourceItem): SourceFile[] => {
  const own = walk(item.dir);
  const shared = item.shared ?? [];
  const included = new Set(
    shared
      .filter(({ include }) => include === "all")
      .flatMap(({ dir }) => walk(dir))
  );
  const pending = [...own, ...included];
  for (let from = pending.pop(); from; from = pending.pop()) {
    if (!isCode(from)) {
      continue;
    }
    for (const specifier of svelteImports(readText(from), from)) {
      if (!specifier.startsWith(".")) {
        continue;
      }
      const target = resolveRelative(from, specifier);
      if (isInside(item.dir, target) || included.has(target)) {
        continue;
      }
      const owner = shared.find(({ dir }) => isInside(dir, target));
      if (!owner) {
        throw new Error(
          `${item.name}: ${toPosix(relative(root, from))} imports ${toPosix(relative(root, target))}, which is outside the item`
        );
      }
      if (!isIgnored(posix.basename(target))) {
        included.add(target);
        pending.push(target);
      }
    }
  }
  const home = (path: string) => {
    if (isInside(item.dir, path)) {
      return posix.join(item.home, toPosix(relative(item.dir, path)));
    }
    const owner = shared.find(({ dir }) => isInside(dir, path));
    if (!owner) {
      throw new Error(`${item.name}: ${path} has no home`);
    }
    return posix.join(owner.home, toPosix(relative(owner.dir, path)));
  };
  // Theme files feed the item's `css`; they are not installed.
  return [...own, ...included]
    .filter((path) => posix.basename(path) !== "theme.css")
    .map((path) => ({ path: home(path), source: path }));
};

const packageName = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");

const isBare = (specifier: string) =>
  !specifier.startsWith(".") &&
  !specifier.startsWith("$") &&
  !specifier.startsWith("node:");

const defaultRange = (name: string) =>
  svelteRanges[name] ??
  ranges[name] ??
  Object.entries(ranges).find(
    ([pattern]) =>
      pattern.endsWith("/*") && name.startsWith(pattern.slice(0, -1))
  )?.[1];

const resolveDependencies = (
  name: string,
  specifiers: string[],
  react: Item | undefined
) => {
  const names = new Set(
    [...specifiers, ...(svelteExtras[name] ?? [])]
      .filter(isBare)
      .map(packageName)
      .filter((entry) => !scaffold.some((pattern) => pattern.test(entry)))
  );
  const declared = new Map<string, string>();
  for (const entry of [
    ...(react?.source.dependencies ?? []),
    ...(react?.meta.dependencies ?? []),
  ]) {
    const parsed = parseDependency(entry);
    if (reactOnly.some((pattern) => pattern.test(parsed.name))) {
      continue;
    }
    names.add(parsed.name);
    if (parsed.range) {
      declared.set(parsed.name, parsed.range);
    }
  }
  return [...names]
    .map((entry) => {
      const range = declared.get(entry) ?? defaultRange(entry);
      if (!range) {
        throw new Error(
          `${name}: no version range for "${entry}". Add it to svelteRanges in scripts/registry/svelte.ts.`
        );
      }
      return `${entry}@${range}`;
    })
    .toSorted();
};

export interface SvelteRegistryFile {
  content: string;
  target: string;
  type: "registry:component";
}

export interface SvelteRegistryItem {
  $schema: string;
  name: string;
  title: string;
  type: "registry:block" | "registry:component";
  description: string;
  devDependencies: string[];
  registryDependencies?: string[];
  files: SvelteRegistryFile[];
  cssVars?: { theme: Record<string, string> };
  css?: Record<string, CssRules>;
}

const sortKeys = <T>(record: Record<string, T>) =>
  Object.fromEntries(
    Object.entries(record).toSorted(([a], [b]) => a.localeCompare(b))
  );

const buildItem = (
  item: SvelteSourceItem,
  reactItems: Item[],
  slots: Map<string, string>,
  preset?: string
): SvelteRegistryItem => {
  const react = reactItems.find((entry) => entry.meta.name === item.name);
  if (!react) {
    throw new Error(
      `${item.name}: there is no React item of that name to mirror`
    );
  }
  const needs = new Set<string>();
  const ui = new Set<string>();
  const code = collectFiles(item).map((file) => {
    const label = toPosix(relative(root, file.source));
    if (!isCode(file.source)) {
      return { ...file, content: readText(file.source), label };
    }
    const rewritten = rewriteImports(
      inlinePresetClasses(readText(file.source), file.source, slots),
      label
    );
    for (const name of rewritten.items) {
      needs.add(name);
    }
    for (const name of rewritten.ui) {
      ui.add(name);
    }
    return { ...file, content: rewritten.content, label };
  });
  needs.delete(item.name);
  // The CSS is the React item's, already inlined for this preset.
  const css = react.files
    .filter((file) => file.source.endsWith(".css"))
    .map((file) => ({
      content: transform(
        readText(file.source),
        toPosix(relative(root, file.source)),
        slots,
        preset
      ),
      path: file.path,
    }));
  const specifiers = code
    .filter((file) => isCode(file.source))
    .flatMap((file) => svelteImports(file.content, file.source));
  const theme = mergeThemes(
    react.themeFiles.map((path) =>
      readTheme(path, toPosix(relative(root, path)))
    ),
    item.name
  );
  const files = [...code, ...css]
    .map(({ content, path }) => ({
      content,
      target: path,
      type: "registry:component" as const,
    }))
    .toSorted((a, b) => a.target.localeCompare(b.target));
  const output: SvelteRegistryItem = {
    $schema: itemSchema,
    description: react.meta.description,
    devDependencies: resolveDependencies(item.name, specifiers, react),
    files,
    name: item.name,
    title: react.meta.title,
    type:
      react.meta.type === "registry:block"
        ? "registry:block"
        : "registry:component",
  };
  const registryDependencies = [
    ...[...ui].toSorted(),
    ...[...needs].toSorted().map((name) => svelteRegistryUrl(name, preset)),
  ];
  if (registryDependencies.length > 0) {
    output.registryDependencies = registryDependencies;
  }
  if (Object.keys(theme.theme).length > 0) {
    output.cssVars = { theme: sortKeys(theme.theme) };
  }
  if (Object.keys(theme.css).length > 0) {
    output.css = sortKeys(theme.css);
  }
  return output;
};

const serialize = (value: unknown) => JSON.stringify(value, null, 2);

const write = (dir: string, items: SvelteRegistryItem[]) => {
  mkdirSync(dir, { recursive: true });
  for (const item of items) {
    writeFileSync(resolve(dir, `${item.name}.json`), serialize(item));
  }
  writeFileSync(
    resolve(dir, "registry.json"),
    serialize({
      $schema: catalogSchema,
      homepage,
      items: items.map((item) => ({
        description: item.description,
        devDependencies: item.devDependencies,
        files: item.files.map(({ target, type }) => ({ target, type })),
        name: item.name,
        registryDependencies: item.registryDependencies,
        title: item.title,
        type: item.type,
      })),
      name: "editorcn",
    })
  );
};

/** Builds r/svelte for the default preset and r/svelte/presets/<name>. */
export const buildSvelteRegistry = () => {
  const target = resolve(root, outDir, svelteDir);
  rmSync(target, { force: true, recursive: true });
  const reactItems = discover();
  const items = sources();
  for (const name of presetNames()) {
    const slots = loadPreset(name);
    const preset = name === defaultPreset ? undefined : name;
    const dir = preset ? resolve(target, presetsDir, preset) : target;
    write(
      dir,
      items.map((item) => buildItem(item, reactItems, slots, preset))
    );
  }
  return { count: items.length, dir: toPosix(relative(root, target)) };
};
