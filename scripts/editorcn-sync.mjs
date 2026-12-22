#!/usr/bin/env node
/**
 * Installs or updates the editorcn editors (Svelte 5 port) in a shadcn-svelte
 * project, into one folder of your choice. Copy it into the project and run it
 * from the folder that holds `components.json`:
 *
 *   curl -fsSL https://raw.githubusercontent.com/deepflowteam/editorcn/main/scripts/editorcn-sync.mjs -o scripts/editorcn.mjs
 *   node scripts/editorcn.mjs [item ...]        # or bun scripts/editorcn.mjs
 *
 * - Source: `deepflowteam/editorcn@main` on GitHub. `--ref <branch|tag|commit>`
 *   picks another commit; `--from <dir|url>` reads a local checkout of the
 *   repository, a registry folder or a URL base instead. The commit installed
 *   is written to `<folder>/.version`.
 * - Items: the names given, else the ones of the last run (`<folder>/.items`),
 *   else DEFAULT_ITEMS. Registry dependencies between editorcn items are
 *   followed. `--preset <compact|sharp|soft>` picks a preset.
 * - The files go to `<components alias>/editorcn/` (`--name` changes the folder
 *   name, `--dir` the components folder). That folder is deleted and written
 *   again (only `README.md` is kept), so a file removed upstream does not
 *   linger: keep your own code outside it. The MIT `LICENSE` is copied in.
 * - Items only import each other relatively. The `$COMPONENTS$`, `$UI$` and
 *   `$UTILS$` placeholders that templates use become relative paths to this
 *   folder, to the shadcn-svelte components and to the utils file, so it works
 *   with any alias setup (a workspace UI package included). A template that
 *   needs a shadcn-svelte component the project lacks is reported.
 * - npm packages that are missing are added with the project's package
 *   manager. `@tiptap/*` packages get the range `@tiptap/core` already has, so
 *   one Tiptap version is installed. `--no-deps-install` only lists them.
 * - Animations, keyframes and the Tailwind `@source` for the folder's `.ts`
 *   files go to the stylesheet of `components.json`, between `editorcn:start`
 *   and `editorcn:end` comments, rewritten on every run.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const REPO = "deepflowteam/editorcn";
const REGISTRY_PATH = "apps/web/public/r/svelte";
const DEFAULT_ITEMS = [
  "editor",
  "image-placeholder",
  "table",
  "code-block",
  "callout",
  "paste-cleanup",
];
const cwd = process.cwd();

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  if (i === -1) {
    return;
  }
  const value = args[i + 1];
  args.splice(i, 2);
  return value;
};
const flag = (name) => {
  const i = args.indexOf(name);
  if (i !== -1) {
    args.splice(i, 1);
  }
  return i !== -1;
};
if (args.includes("--help") || args.includes("-h")) {
  console.log(
    "usage: editorcn [item ...] [--ref <ref>] [--from <dir|url>] [--preset <name>] [--dir <components folder>] [--name <folder>] [--no-deps-install]"
  );
  process.exit(0);
}
const fromOption = option("--from");
const ref = option("--ref") ?? "main";
const dirOption = option("--dir");
const NAME = option("--name") ?? "editorcn";
const preset = option("--preset");
const skipDeps = flag("--no-deps-install");

const fail = (message) => {
  console.error(`editorcn: ${message}`);
  process.exit(1);
};
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf-8"));

const configFile = path.join(cwd, "components.json");
if (!fs.existsSync(configFile)) {
  fail("no components.json here: run it from your shadcn-svelte project");
}
const config = readJson(configFile);
const pkgFile = path.join(cwd, "package.json");
const pkg = readJson(pkgFile);

const aliases = config.aliases ?? {};

/** The folder `<prefix><rest>` maps to through an exports/imports map. */
const throughMap = (map, prefix, rest) => {
  if (!map) {
    return null;
  }
  const want = `${prefix}${rest}/`;
  for (const [key, value] of Object.entries(map)) {
    const target = [value]
      .flat()
      .map((t) => (typeof t === "string" ? t : t?.default))
      .find((t) => typeof t === "string" && t.includes("*"));
    if (!key.includes("*") || !target) {
      continue;
    }
    const [keyPrefix] = key.split("*");
    if (!want.startsWith(keyPrefix)) {
      continue;
    }
    return path.join(cwd, target.split("*")[0], want.slice(keyPrefix.length));
  }
  return null;
};
/**
 * The folder (or extensionless file) an import alias points to: `$lib/...` is
 * `src/lib/...`; `#...` goes through the `imports` map of package.json; a self
 * reference `<package name>/<sub>` goes through its `exports` map (a workspace
 * UI package).
 */
const aliasDir = (alias) => {
  if (!alias) {
    return null;
  }
  if (alias === "$lib" || alias.startsWith("$lib/")) {
    return path.join(cwd, "src/lib", alias.slice("$lib".length));
  }
  if (alias.startsWith("#")) {
    return (
      throughMap(pkg.imports, "#", alias.slice(1)) ??
      (alias === "#lib" || alias.startsWith("#lib/")
        ? path.join(cwd, "src/lib", alias.slice("#lib".length))
        : null)
    );
  }
  if (pkg.name && alias.startsWith(`${pkg.name}/`)) {
    return throughMap(pkg.exports, "./", alias.slice(pkg.name.length + 1));
  }
  return null;
};
const componentsDir = dirOption
  ? path.resolve(cwd, dirOption)
  : aliasDir(aliases.components);
if (!componentsDir) {
  fail(
    `cannot resolve the components alias "${aliases.components}"; pass --dir <folder>`
  );
}
const rootDir = path.join(componentsDir, NAME);
const uiDir = aliasDir(aliases.ui) ?? path.join(componentsDir, "ui");
const libDir = aliasDir(aliases.lib) ?? path.dirname(componentsDir);
const utilsFile = aliasDir(aliases.utils) ?? path.join(libDir, "utils");
const hooksDir = aliasDir(aliases.hooks) ?? path.join(libDir, "hooks");

// 1. Where the registry is.
// `base` is the folder or URL that holds `<item>.json`; `checkout` the root
// of a local checkout, when there is one.
let base;
let checkout = null;
let version;
if (!fromOption) {
  const res = await fetch(
    `https://api.github.com/repos/${REPO}/commits/${ref}`,
    {
      headers: { "User-Agent": "editorcn-sync" },
    }
  );
  if (!res.ok) {
    fail(`GitHub ${REPO}@${ref}: HTTP ${res.status}`);
  }
  const { sha } = await res.json();
  base = `https://raw.githubusercontent.com/${REPO}/${sha}/${REGISTRY_PATH}`;
  version = `${REPO}@${sha}`;
} else if (/^https?:/.test(fromOption)) {
  base = fromOption.replace(/\/$/, "");
  version = base;
} else {
  const dir = path.resolve(cwd, fromOption);
  if (fs.existsSync(path.join(dir, REGISTRY_PATH))) {
    checkout = dir;
    base = path.join(dir, REGISTRY_PATH);
  } else if (fs.existsSync(path.join(dir, "registry.json"))) {
    base = dir;
  } else {
    fail(`no editorcn registry in ${dir}`);
  }
  const git = checkout
    ? spawnSync("git", ["-C", checkout, "rev-parse", "HEAD"], {
        encoding: "utf-8",
      })
    : null;
  const sha = git?.status === 0 ? git.stdout.trim() : null;
  const dirty =
    checkout &&
    spawnSync("git", ["-C", checkout, "status", "--porcelain", REGISTRY_PATH], {
      encoding: "utf-8",
    }).stdout?.trim();
  version = sha
    ? `${REPO}@${sha} (local checkout${dirty ? ", modified" : ""})`
    : dir;
}
const isUrl = /^https?:/.test(base);
const itemBase = preset ? `${base}/presets/${preset}` : base;
const load = async (name) => {
  if (isUrl) {
    const res = await fetch(`${itemBase}/${name}.json`, {
      headers: { "User-Agent": "editorcn-sync" },
    });
    if (!res.ok) {
      fail(`${itemBase}/${name}.json: HTTP ${res.status}`);
    }
    return res.json();
  }
  const file = path.join(itemBase, `${name}.json`);
  if (!fs.existsSync(file)) {
    fail(`no registry item "${name}" (${file})`);
  }
  return readJson(file);
};
const license = await (async () => {
  if (checkout) {
    const file = path.join(checkout, "LICENSE");
    return fs.existsSync(file) ? fs.readFileSync(file, "utf-8") : null;
  }
  if (!isUrl || !base.includes("raw.githubusercontent.com")) {
    return null;
  }
  const res = await fetch(`${base.slice(0, -REGISTRY_PATH.length)}LICENSE`);
  return res.ok ? res.text() : null;
})();

// 2. The items, with the editorcn items they depend on.
const itemsFile = path.join(rootDir, ".items");
const lastItems = fs.existsSync(itemsFile)
  ? fs.readFileSync(itemsFile, "utf-8").split(/\s+/).filter(Boolean)
  : DEFAULT_ITEMS;
const requested = args.length > 0 ? args : lastItems;
const items = new Map();
const shadcnNeeded = new Set();
const queue = [...requested];
while (queue.length) {
  const name = queue.shift();
  if (items.has(name)) {
    continue;
  }
  const item = await load(name);
  items.set(name, item);
  for (const dep of item.registryDependencies ?? []) {
    const own = /\/r\/svelte\/(?:presets\/[^/]+\/)?([^/]+)\.json$/.exec(
      dep
    )?.[1];
    if (own) {
      queue.push(own);
    } else {
      shadcnNeeded.add(dep);
    }
  }
}

// 3. Files: the folder is written from scratch (README.md is ours and stays).
const relative = (fromFile, to) => {
  const rel = path
    .relative(path.dirname(fromFile), to)
    .split(path.sep)
    .join("/");
  return rel.startsWith(".") ? rel : `./${rel}`;
};
const withPaths = (content, target) =>
  content
    .replaceAll("$COMPONENTS$", relative(target, rootDir))
    .replaceAll("$UI$", relative(target, uiDir))
    .replaceAll("$UTILS$", relative(target, utilsFile))
    .replaceAll("$HOOKS$", relative(target, hooksDir))
    .replaceAll("$LIB$", relative(target, libDir));
const readme = path.join(rootDir, "README.md");
const keptReadme = fs.existsSync(readme)
  ? fs.readFileSync(readme, "utf-8")
  : null;
fs.rmSync(rootDir, { force: true, recursive: true });
const written = new Map();
for (const item of items.values()) {
  for (const file of item.files) {
    const target = path.join(rootDir, file.target);
    const content = withPaths(file.content, target);
    // Items share files (extensions/core, extensions/ui): they must agree.
    if (written.has(target) && written.get(target) !== content) {
      fail(
        `${file.target} differs between items: the registry is inconsistent`
      );
    }
    written.set(target, content);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
    for (const [, ui] of file.content.matchAll(/\$UI\$\/([a-z-]+)\//g)) {
      shadcnNeeded.add(ui);
    }
  }
}
fs.writeFileSync(path.join(rootDir, ".version"), `${version}\n`);
fs.writeFileSync(itemsFile, `${[...requested].join("\n")}\n`);
if (preset) {
  fs.writeFileSync(path.join(rootDir, ".preset"), `${preset}\n`);
}
if (license) {
  fs.writeFileSync(path.join(rootDir, "LICENSE"), license);
}
if (keptReadme !== null) {
  fs.writeFileSync(readme, keptReadme);
}
console.log(
  `editorcn: ${written.size} files (${[...items.keys()].join(", ")}) from ${version} in ${path.relative(cwd, rootDir)}`
);
const missingUi = [...shadcnNeeded].filter(
  (name) => !fs.existsSync(path.join(uiDir, name))
);
if (missingUi.length) {
  console.warn(
    `editorcn: shadcn-svelte components to add (shadcn-svelte add ${missingUi.join(" ")})`
  );
}

// 4. npm packages that are missing. A newer version you have is left alone.
const have = {
  ...pkg.dependencies,
  ...pkg.devDependencies,
  ...pkg.peerDependencies,
};
const nameOf = (dep) => {
  const at = dep.lastIndexOf("@");
  return at > 0 ? dep.slice(0, at) : dep;
};
const wanted = new Map();
for (const item of items.values()) {
  for (const dep of [
    ...(item.dependencies ?? []),
    ...(item.devDependencies ?? []),
  ]) {
    const name = nameOf(dep);
    if (have[name] || wanted.has(name)) {
      continue;
    }
    // One Tiptap version: follow the range `@tiptap/core` has here. A range
    // with spaces (">=3 <4") cannot be passed on, so the name alone is added.
    const plain = dep.includes(" ") ? name : dep;
    wanted.set(
      name,
      name.startsWith("@tiptap/") && have["@tiptap/core"]
        ? `${name}@${have["@tiptap/core"]}`
        : plain
    );
  }
}
const toAdd = [...wanted.values()];
const packageManager = (() => {
  for (let dir = cwd; ; dir = path.dirname(dir)) {
    const has = (file) => fs.existsSync(path.join(dir, file));
    if (has("bun.lock") || has("bun.lockb")) {
      return ["bun", "add"];
    }
    if (has("pnpm-lock.yaml")) {
      return ["pnpm", "add"];
    }
    if (has("yarn.lock")) {
      return ["yarn", "add"];
    }
    if (has("package-lock.json")) {
      return ["npm", "install"];
    }
    if (path.dirname(dir) === dir) {
      return ["npm", "install"];
    }
  }
})();
if (toAdd.length && !skipDeps) {
  const [cmd, ...rest] = [...packageManager, ...toAdd];
  console.log(`$ ${cmd} ${rest.join(" ")}`);
  const result = spawnSync(cmd, rest, { cwd, stdio: "inherit" });
  if (result.status !== 0) {
    fail(`${cmd} exited with ${result.status}`);
  }
}

// 5. Theme animations, keyframes and the Tailwind source for `.ts` files.
const theme = {};
const rules = {};
for (const item of items.values()) {
  Object.assign(theme, item.cssVars?.theme);
  Object.assign(rules, item.css);
}
const toCss = (object, indent = "") =>
  Object.entries(object)
    .map(([key, value]) =>
      typeof value === "object"
        ? `${indent}${key} {\n${toCss(value, `${indent}\t`)}\n${indent}}`
        : `${indent}${key}: ${value};`
    )
    .join("\n");
const css = config.tailwind?.css && path.join(cwd, config.tailwind.css);
let cssWritten = false;
if (css && fs.existsSync(css)) {
  const start =
    "/* editorcn:start (written by the editorcn sync script; edits are overwritten) */";
  const end = "/* editorcn:end */";
  const themeVars = Object.fromEntries(
    Object.entries(theme)
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => [`--${key}`, value])
  );
  const block = [
    start,
    `@source "${relative(css, rootDir)}/**/*.ts";`,
    Object.keys(themeVars).length
      ? toCss({ "@theme inline": themeVars })
      : null,
    toCss(
      Object.fromEntries(
        Object.entries(rules).toSorted(([a], [b]) => a.localeCompare(b))
      )
    ),
    end,
  ]
    .filter(Boolean)
    .join("\n");
  const text = fs.readFileSync(css, "utf-8");
  const from = text.indexOf("/* editorcn:start");
  const to = text.indexOf(end);
  const next =
    from !== -1 && to > from
      ? `${text.slice(0, from)}${block}${text.slice(to + end.length)}`
      : `${text.trimEnd()}\n\n${block}\n`;
  if (next !== text) {
    fs.writeFileSync(css, next);
    cssWritten = true;
  }
}

console.log(
  [
    "editorcn: done",
    toAdd.length &&
      (skipDeps
        ? `packages to add: ${toAdd.join(" ")}`
        : `packages added: ${toAdd.join(" ")}`),
    cssWritten && `styles written to ${config.tailwind.css}`,
  ]
    .filter(Boolean)
    .join(", ")
);
