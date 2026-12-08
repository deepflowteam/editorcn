// Checks the shadcn-svelte registry written by svelte.ts: every item parses,
// its imports resolve to files it ships, files of the items it depends on,
// shadcn-svelte components it depends on, or packages it declares; no preset
// slot survived, and every preset ships the same items.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { posix, resolve } from "node:path";

import { presetNames, defaultPreset } from "../presets.ts";
import { presetsDir } from "./config.ts";
import { parseDependency } from "./dependencies.ts";
import { svelteImports, svelteRegistryUrl } from "./svelte.ts";
import type { SvelteRegistryItem } from "./svelte.ts";

const slotToken = /(?<![\w-])ec-[a-z0-9]+(?:-[a-z0-9]+)*(?![\w-])/;
const scaffold = [/^svelte(\/|$)/, /^\$app\//, /^\$env\//];
const isCode = (path: string) => /\.(svelte|ts|js)$/.test(path);

const packageName = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");

const resolves = (shipped: Set<string>, base: string) =>
  [
    base,
    base.replace(/\.js$/, ".ts"),
    `${base}.ts`,
    `${base}.js`,
    `${base}.svelte`,
    posix.join(base, "index.ts"),
    posix.join(base, "index.js"),
  ].some((candidate) => shipped.has(candidate));

const itemFiles = (dir: string) =>
  readdirSync(dir)
    .filter((file) => file.endsWith(".json") && file !== "registry.json")
    .toSorted();

interface Scope {
  /** Files the item ships. */
  shipped: Set<string>;
  /** Packages the item declares. */
  declared: Set<string>;
  /** shadcn-svelte components the item depends on. */
  ui: Set<string>;
  /** Files of every editorcn item the item depends on. */
  external: Set<string>;
}

const checkPlaceholder = (target: string, specifier: string, scope: Scope) => {
  if (specifier === "$UTILS$.js") {
    return;
  }
  const ui = /^\$UI\$\/([a-z0-9-]+)\//.exec(specifier)?.[1];
  if (ui) {
    return scope.ui.has(ui)
      ? undefined
      : `${target} imports "${specifier}", but "${ui}" is not a registry dependency`;
  }
  if (specifier.startsWith("$COMPONENTS$/")) {
    const path = specifier.slice("$COMPONENTS$/".length);
    return resolves(scope.shipped, path) || resolves(scope.external, path)
      ? undefined
      : `${target} imports "${specifier}", which neither the item nor its registry dependencies ship`;
  }
  return `${target} imports the unknown placeholder "${specifier}"`;
};

const checkSpecifier = (target: string, specifier: string, scope: Scope) => {
  const { shipped, declared } = scope;
  if (specifier.startsWith(".")) {
    const base = posix.join(posix.dirname(target), specifier);
    return resolves(shipped, base)
      ? undefined
      : `${target} imports "${specifier}", which the item does not ship`;
  }
  if (/^\$[A-Z]+\$/.test(specifier)) {
    return checkPlaceholder(target, specifier, scope);
  }
  if (specifier.startsWith("$lib") || specifier.startsWith("@editorcn/")) {
    return `${target} imports the project path "${specifier}"`;
  }
  if (
    scaffold.some((pattern) => pattern.test(specifier)) ||
    declared.has(packageName(specifier))
  ) {
    return;
  }
  return `${target} imports "${packageName(specifier)}", which is not a dependency`;
};

const checkFile = (file: SvelteRegistryItem["files"][number], scope: Scope) => {
  const problems: (string | undefined)[] = [];
  if (file.target.startsWith("/") || file.target.includes("..")) {
    problems.push(
      `${file.target} must be a relative path inside the components alias`
    );
  }
  if (!isCode(file.target)) {
    return problems;
  }
  const slot = slotToken.exec(file.content)?.[0];
  if (slot) {
    problems.push(`${file.target} still holds the preset slot "${slot}"`);
  }
  for (const specifier of svelteImports(file.content, file.target)) {
    problems.push(checkSpecifier(file.target, specifier, scope));
  }
  return problems;
};

const checkMeta = (item: SvelteRegistryItem) => [
  item.$schema?.startsWith("https://shadcn-svelte.com/")
    ? undefined
    : "not a shadcn-svelte registry item",
  /^[a-z0-9-]+$/.test(item.name ?? "")
    ? undefined
    : `invalid name "${item.name}"`,
  item.title && item.description && item.files.length > 0
    ? undefined
    : "needs a title, a description and files",
  ...item.devDependencies.map((entry) =>
    parseDependency(entry).range
      ? undefined
      : `dependency "${entry}" has no version range`
  ),
];

const checkItem = (
  label: string,
  item: SvelteRegistryItem,
  items: Map<string, SvelteRegistryItem>,
  preset: string | undefined
) => {
  const problems: (string | undefined)[] = [];
  const ui = new Set<string>();
  const external = new Set<string>();
  for (const dependency of item.registryDependencies ?? []) {
    if (/^[a-z0-9-]+$/.test(dependency)) {
      ui.add(dependency);
      continue;
    }
    const name = posix.basename(dependency, ".json");
    const other = items.get(name);
    if (!other || dependency !== svelteRegistryUrl(name, preset)) {
      problems.push(
        `registry dependency "${dependency}" is not an item of this registry`
      );
      continue;
    }
    for (const file of other.files) {
      external.add(file.target);
    }
  }
  const scope: Scope = {
    declared: new Set(
      item.devDependencies.map((entry) => parseDependency(entry).name)
    ),
    external,
    shipped: new Set(item.files.map(({ target }) => target)),
    ui,
  };
  return [
    ...checkMeta(item),
    ...problems,
    ...item.files.flatMap((file) => checkFile(file, scope)),
  ]
    .filter((problem): problem is string => problem !== undefined)
    .map((problem) => `${label}: ${problem}`);
};

const readItems = (dir: string, names: string[], label: string) => {
  const errors: string[] = [];
  const items = new Map<string, SvelteRegistryItem>();
  for (const file of names) {
    try {
      const item = JSON.parse(
        readFileSync(resolve(dir, file), "utf-8")
      ) as SvelteRegistryItem;
      if (`${item.name}.json` === file) {
        items.set(item.name, item);
      } else {
        errors.push(
          `${label}${file}: name "${item.name}" does not match the file`
        );
      }
    } catch (error) {
      errors.push(`${label}${file}: invalid JSON (${String(error)})`);
    }
  }
  return { errors, items };
};

const verifyDir = (dir: string, label: string, preset?: string) => {
  const names = itemFiles(dir);
  if (names.length === 0) {
    return [`${label}: no items`];
  }
  const { errors, items } = readItems(dir, names, label);
  for (const item of items.values()) {
    errors.push(...checkItem(`${label}${item.name}.json`, item, items, preset));
  }
  const catalog = JSON.parse(
    readFileSync(resolve(dir, "registry.json"), "utf-8")
  ) as {
    items: { name: string }[];
  };
  const listed = catalog.items.map(({ name }) => `${name}.json`).toSorted();
  if (listed.join(",") !== names.join(",")) {
    errors.push(`${label}registry.json does not list exactly the item files`);
  }
  return errors;
};

export const verifySvelte = (svelteOut: string) => {
  const errors = verifyDir(svelteOut, "svelte/");
  const root = itemFiles(svelteOut).join(",");
  for (const preset of presetNames().filter((name) => name !== defaultPreset)) {
    const dir = resolve(svelteOut, presetsDir, preset);
    if (!existsSync(dir)) {
      errors.push(`svelte/${presetsDir}/${preset} is missing`);
      continue;
    }
    errors.push(...verifyDir(dir, `svelte/${presetsDir}/${preset}/`, preset));
    if (itemFiles(dir).join(",") !== root) {
      errors.push(
        `svelte/${presetsDir}/${preset} does not ship the same items as svelte/`
      );
    }
  }
  return errors;
};
