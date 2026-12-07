<!--
  @component
  Live Mermaid preview under a `mermaid` code block, port of the React view's
  `MermaidPreview`. Renders 300ms after the code stops changing; Mermaid is
  imported lazily.
-->
<script lang="ts">
  import { useToolbar } from "../core/context";

  let { code }: { code: string } = $props();

  const toolbar = useToolbar();
  const uid = $props.id();
  const id = `ext-mermaid-${uid.replaceAll(/[^a-zA-Z0-9]/g, "")}`;
  let svg = $state("");
  let error = $state<string | null>(null);

  $effect(() => {
    const source = code;
    const {diagramError} = toolbar.labels;
    if (!source.trim()) {
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        mermaid.initialize({
          securityLevel: "strict",
          startOnLoad: false,
          suppressErrorRendering: true,
          theme: document.documentElement.classList.contains("dark")
            ? "dark"
            : "default",
        });
        const result = await mermaid.render(id, source);
        if (!cancelled) {
          ({ svg } = result);
          error = null;
        }
      } catch (error_) {
        if (!cancelled) {
          error = error_ instanceof Error ? error_.message : diagramError;
        }
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  });
</script>

{#if code.trim()}
  <div class="ext-code-block-mermaid" contenteditable="false">
    {#if error}
      <div class="ext-code-block-mermaid-error">{error}</div>
    {/if}
    {#if !error && svg}
      <div class="ext-code-block-mermaid-svg">{@html svg}</div>
    {/if}
    {#if !error && !svg}
      <div class="ext-code-block-mermaid-status">
        {toolbar.labels.renderingDiagram}
      </div>
    {/if}
  </div>
{/if}
