<!--
  @component
  Renders Mermaid source as a diagram, port of the React `MermaidPreview`.
  Shows the empty label without source, the source with a "rendering" (or
  error) message until the first render, then the SVG; later edits re-render
  after 300ms and keep the last good SVG, with the error above it, when the
  source does not parse. Follows the page's light/dark mode.

  Props: `value` (the source, `null` for none), `class`.
-->
<script lang="ts" module>
  export interface MermaidPreviewProps {
    class?: string;
    value: string | null;
  }

  const RENDER_DELAY = 300;

  interface RenderState {
    error?: string;
    key: string;
    svg?: string;
  }
</script>

<script lang="ts">
  import { untrack } from "svelte";

  import { useToolbar } from "../core/context";
  import { cn } from "../ui/utils";
  import { cache, renderCached, useMermaidTheme } from "./render";

  let { class: className, value }: MermaidPreviewProps = $props();

  const source = $derived(value?.trim() ?? "");
  const mermaidTheme = useMermaidTheme();
  const theme = $derived(mermaidTheme.current);
  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const key = $derived(`${theme}\n${source}`);
  let renderState = $state.raw<RenderState>(
    untrack(() => ({ key, svg: cache.get(key) }))
  );
  // Like React's `useRef`: not reactive.
  let rendered = untrack(() => Boolean(renderState.svg));

  $effect(() => {
    const currentKey = key;
    const currentSource = source;
    const currentTheme = theme;
    if (!currentSource) {
      return;
    }
    if (cache.has(currentKey)) {
      rendered = true;
      return;
    }
    let cancelled = false;
    const timer = setTimeout(
      async () => {
        try {
          const svg = await renderCached(currentSource, currentTheme);
          if (!cancelled) {
            rendered = true;
            renderState = { key: currentKey, svg };
          }
        } catch (error) {
          if (!cancelled) {
            renderState = {
              error: error instanceof Error ? error.message : "",
              key: currentKey,
              svg: renderState.svg,
            };
          }
        }
      },
      rendered ? RENDER_DELAY : 0
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  });

  const failure = $derived(
    renderState.key === key ? renderState.error : undefined
  );
  const error = $derived(failure === "" ? labels.diagramError : failure);
  // `cache` is not reactive; like React, it is read again whenever the key
  // or the render state changes.
  const svg = $derived(cache.get(key) ?? renderState.svg);
</script>

{#if !source}
  <div
    class={cn(
      "ext-mermaid-empty flex ec-ext-mermaid-empty items-center justify-center",
      className
    )}
  >
    {labels.emptyDiagram}
  </div>
{:else if !svg}
  <div class={cn("ext-mermaid-fallback", className)}>
    <output
      class={cn(
        "block ec-ext-mermaid-message whitespace-pre-wrap",
        error ? "ec-ext-mermaid-message-error" : "ec-ext-mermaid-message-idle"
      )}
    >{error ?? labels.renderingDiagram}</output>
    <pre class="ec-ext-mermaid-fallback overflow-x-auto"><code>{source}</code></pre>
  </div>
{:else}
  <div class={cn("ext-mermaid-preview flex flex-col", className)}>
    {#if error}
      <output
        class="ext-mermaid-error block ec-ext-mermaid-error whitespace-pre-wrap"
      >{error}</output>
    {/if}
    <div
      class={cn(
        "ext-mermaid-svg flex justify-center overflow-auto ec-ext-mermaid-svg",
        error && "ec-ext-mermaid-svg-error"
      )}
    >{@html svg}</div>
  </div>
{/if}
