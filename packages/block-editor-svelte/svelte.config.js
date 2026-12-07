import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

import { presetPreprocess } from "../../scripts/preset-svelte.ts";

/** @type {import("@sveltejs/vite-plugin-svelte").SvelteConfig} */
export default {
  preprocess: [presetPreprocess(), vitePreprocess()],
};
