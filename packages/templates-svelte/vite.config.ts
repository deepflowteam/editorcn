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

// Tailwind scans the source files, and the extensions (consumed from source)
// hold preset slots (`ec-*`) rather than the classes the preprocessor swaps
// in. List the default preset's classes, in both their plain and bits-ui
// (primitives) forms, as inline sources for the playground.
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

const packages = resolve(import.meta.dirname, "..");

export default defineConfig({
  plugins: [
    tailwindcss(),
    svelte({ configFile: resolve(import.meta.dirname, "svelte.config.js") }),
  ],
  resolve: {
    // The templates import the editor packages and their CSS the way the
    // registry ships them. Resolve the packages to their sources, so nothing
    // needs building first, and the CSS to the React packages' CSS, which the
    // Svelte packages share.
    alias: [
      { find: "$lib", replacement: resolve(import.meta.dirname, "src/lib") },
      {
        find: /^@editorcn\/(editor|block-editor)-svelte\/style\.css$/,
        replacement: `${packages}/$1/src/style.css`,
      },
      {
        find: /^@editorcn\/(editor|block-editor)-svelte$/,
        replacement: `${packages}/$1-svelte/src/index.ts`,
      },
      {
        find: /^@editorcn\/extensions-svelte\/([\w-]+)\/style\.css$/,
        replacement: `${packages}/extensions/src/$1/style.css`,
      },
      {
        find: "@editorcn/static-renderer-svelte/style.css",
        replacement: `${packages}/static-renderer/src/style.css`,
      },
    ],
    ...(process.env.VITEST && { conditions: ["browser"] }),
  },
  root: process.env.VITEST ? undefined : "playground",
  test: {
    environment: "happy-dom",
    include: ["src/**/*.test.ts"],
  },
});
