import { resolve } from "node:path";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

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
    // `embed.test.ts` imports an extension from source, whose icons are
    // `.svelte` files in a package this one does not depend on.
    server: { deps: { inline: ["@lucide/svelte"] } },
  },
});
