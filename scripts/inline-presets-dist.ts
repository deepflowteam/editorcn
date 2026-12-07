import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { defaultPreset, inlinePresetClasses, loadPreset } from "./presets.ts";

// svelte-package runs the preset preprocessor on .svelte files, but the type
// declarations it writes are generated from the original source, so literal
// class strings (tailwind-variants bases, for one) still name preset slots.
// Inline them in the emitted .d.ts files too, in their bits-ui form.
const [dir] = process.argv.slice(2);
if (!dir) {
  throw new Error("usage: node scripts/inline-presets-dist.ts <dist dir>");
}

const slots = loadPreset(defaultPreset);

const walk = (path: string): string[] =>
  readdirSync(path, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? walk(join(path, entry.name))
      : [join(path, entry.name)]
  );

for (const file of walk(resolve(dir)).filter((path) =>
  path.endsWith(".d.ts")
)) {
  const source = readFileSync(file, "utf-8");
  // The label decides the form: under `primitives/`, the bits-ui
  // (data-state) form, as the preprocessor gives those components.
  const output = inlinePresetClasses(source, `${file}.svelte`, slots);
  if (output !== source) {
    writeFileSync(file, output);
  }
}
