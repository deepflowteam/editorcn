import type * as Presets from "./presets.ts";

const presets = import(new URL("presets.ts", import.meta.url).href) as Promise<
  typeof Presets
>;

// A Svelte preprocessor that replaces preset slots (`ec-*`) with the default
// preset's Tailwind classes, like `presetVitePlugin` does for .ts/.tsx files.
// It runs for the dev server, the tests, svelte-check and svelte-package, so
// the code that ships is plain Tailwind.
export const presetPreprocess = () => ({
  async markup({ content, filename }: { content: string; filename?: string }) {
    if (!filename?.endsWith(".svelte")) {
      return;
    }
    const { defaultPreset, inlinePresetClasses, loadPreset } = await presets;
    return {
      code: inlinePresetClasses(content, filename, loadPreset(defaultPreset)),
    };
  },
  name: "editorcn-preset",
});
