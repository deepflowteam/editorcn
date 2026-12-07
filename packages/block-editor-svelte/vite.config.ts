import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

import {
  defaultPreset,
  inlinePresetClasses,
  loadPreset,
} from "../../scripts/presets.ts";

// Tailwind scans the source files, which hold preset slots (`ec-*`) rather
// than the classes the preprocessor swaps in. List the default preset's
// classes, in both their plain and bits-ui (primitives) forms, as inline
// sources for the playground.
const writePresetSources = () => {
  const slots = loadPreset(defaultPreset);
  const names = [...slots.keys()].join(" ");
  const classes = new Set(
    [
      inlinePresetClasses(names, "preset.svelte", slots),
      inlinePresetClasses(names, "primitives/preset.svelte", slots),
    ]
      .join(" ")
      .split(" ")
      .filter(Boolean)
  );
  const dir = resolve(import.meta.dirname, "playground/.generated");
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    resolve(dir, "preset-sources.css"),
    [...classes]
      .toSorted()
      .map(
        (item) =>
          `@source inline("${item.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}");`
      )
      .join("\n")
  );
};

writePresetSources();

export default defineConfig({
  plugins: [
    tailwindcss(),
    svelte({ configFile: resolve(import.meta.dirname, "svelte.config.js") }),
  ],
  resolve: process.env.VITEST ? { conditions: ["browser"] } : undefined,
  root: process.env.VITEST ? undefined : "playground",
  test: {
    environment: "happy-dom",
    include: ["src/**/*.test.ts"],
  },
});
