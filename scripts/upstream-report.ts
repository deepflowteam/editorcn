// Lists what changed upstream and what the Svelte port should mirror.
//
//   node scripts/upstream-report.ts <base> <head>
//
// Prints Markdown: the upstream commits, then every changed file grouped by
// what it means for the Svelte packages (a React file with a Svelte
// counterpart, a React file with none yet, shared CSS/presets, the registry
// build, or nothing to port).

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { posix, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

const [base, head] = process.argv.slice(2);
if (!(base && head)) {
  throw new Error("usage: node scripts/upstream-report.ts <base> <head>");
}

const git = (...args: string[]) =>
  execFileSync("git", args, { cwd: root, encoding: "utf-8" }).trim();

const ports: [react: string, svelte: string][] = [
  ["packages/editor/src/", "packages/editor-svelte/src/"],
  ["packages/block-editor/src/", "packages/block-editor-svelte/src/"],
  ["packages/extensions/src/", "packages/extensions-svelte/src/"],
  ["packages/static-renderer/src/", "packages/static-renderer-svelte/src/"],
  ["apps/web/src/components/templates/", "packages/templates-svelte/src/"],
];

const shared = [
  /^packages\/content\//,
  /^packages\/(editor|block-editor|extensions)\/src\/.*\.css$/,
];

const registry = [/^scripts\//];

const kebab = (name: string) =>
  name.replaceAll(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

// The Svelte file(s) a React file most likely maps to.
const counterparts = (file: string, svelteDir: string, reactDir: string) => {
  const rel = file.slice(reactDir.length);
  const dir = posix.dirname(rel);
  const stem = posix.basename(rel).replace(/\.(tsx?|jsx?)$/, "");
  const names = [stem, kebab(stem)];
  const candidates = names.flatMap((name) =>
    [".svelte", ".ts", ".svelte.ts"].map((ext) =>
      posix.join(svelteDir, dir === "." ? "" : dir, `${name}${ext}`)
    )
  );
  // `index.tsx` in React is often `<folder-name>.svelte` in Svelte.
  if (stem === "index" && dir !== ".") {
    candidates.push(
      posix.join(svelteDir, dir, `${posix.basename(dir)}.svelte`)
    );
  }
  return [...new Set(candidates)].filter((path) =>
    existsSync(resolve(root, path))
  );
};

const isTest = (file: string) =>
  /\.test\.[jt]sx?$/.test(file) || file.includes("/fixtures/");

const commits = git("log", "--oneline", "--no-merges", `${base}..${head}`);
const changed = git("diff", "--name-status", `${base}...${head}`)
  .split("\n")
  .filter(Boolean)
  .map((line) => {
    const [status = "", ...paths] = line.split("\t");
    return { file: paths.at(-1) ?? "", status: status.charAt(0) };
  });

const mapped: string[] = [];
const unmapped: string[] = [];
const styles: string[] = [];
const builds: string[] = [];
const other: string[] = [];

for (const { file, status } of changed) {
  const label = `\`${file}\` (${status})`;
  if (shared.some((pattern) => pattern.test(file))) {
    styles.push(label);
    continue;
  }
  const port = ports.find(([react]) => file.startsWith(react));
  if (port && !isTest(file)) {
    const [react, svelte] = port;
    const targets = counterparts(file, svelte, react);
    if (targets.length > 0) {
      mapped.push(
        `${label} → ${targets.map((target) => `\`${target}\``).join(", ")}`
      );
    } else {
      unmapped.push(label);
    }
  } else if (registry.some((pattern) => pattern.test(file))) {
    builds.push(label);
  } else {
    other.push(label);
  }
}

const section = (title: string, hint: string, items: string[]) =>
  items.length === 0
    ? []
    : [
        `### ${title} (${items.length})`,
        "",
        hint,
        "",
        ...items.map((item) => `- ${item}`),
        "",
      ];

const output = [
  "## Upstream commits",
  "",
  "```",
  commits || "(none)",
  "```",
  "",
  ...section(
    "Mirror in the Svelte port",
    "React files that changed and their Svelte counterparts. Apply the same change there.",
    mapped
  ),
  ...section(
    "No Svelte counterpart found",
    "New or renamed React files. Port them, or note why they do not apply.",
    unmapped
  ),
  ...section(
    "Shared presets and CSS",
    "The Svelte packages use these directly. Check new or renamed `ec-*` slots and CSS hooks against the Svelte components.",
    styles
  ),
  ...section(
    "Build and registry scripts",
    "Check `scripts/registry/svelte.ts`, `svelte-verify.ts` and the preset preprocessor still fit.",
    builds
  ),
  ...section("Nothing to port", "Docs, app and repo files.", other),
];

console.log(output.join("\n"));
