<script lang="ts">
  import { createHighlighter } from "shiki";
  import { StaticRenderer } from "../src/index";
  import { extensions, html, json } from "./content";
  import type { CodeHighlighter, StaticRendererPreset } from "../src/index";

  let dark = $state(false);
  let preset = $state<StaticRendererPreset>("block");
  let sanitize = $state(true);
  let highlighter = $state<CodeHighlighter>();

  $effect(() => {
    document.documentElement.classList.toggle("dark", dark);
  });

  const loadHighlighter = async () => {
    const instance: CodeHighlighter = await createHighlighter({
      langs: ["typescript", "css"],
      themes: ["github-light", "github-dark"],
    });
    highlighter = instance;
  };

  $effect(() => {
    void loadHighlighter();
  });
</script>

<main class="mx-auto flex max-w-4xl flex-col gap-6 p-8">
  <header class="flex flex-wrap items-center gap-4 text-sm">
    <h1 class="mr-auto text-lg font-semibold">StaticRenderer (Svelte)</h1>
    <label class="flex items-center gap-2">
      Preset
      <select bind:value={preset} class="rounded-md border bg-background px-2 py-1">
        <option value="block">block</option>
        <option value="document">document</option>
      </select>
    </label>
    <label class="flex items-center gap-2">
      <input bind:checked={sanitize} type="checkbox" /> Sanitize
    </label>
    <label class="flex items-center gap-2">
      <input bind:checked={dark} type="checkbox" /> Dark
    </label>
    <span data-testid="highlighter" class="text-muted-foreground">
      {highlighter ? "Shiki ready" : "Loading Shiki…"}
    </span>
  </header>

  <section class="rounded-xl border p-6" data-testid="json-pane">
    <StaticRenderer content={json} {extensions} {highlighter} {preset} {sanitize} />
  </section>

  <section class="rounded-xl border p-6" data-testid="html-pane">
    <StaticRenderer
      as="article"
      class="text-sm"
      content={html}
      {highlighter}
      {preset}
      {sanitize}
    />
  </section>
</main>
