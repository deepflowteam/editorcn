<!--
  @component
  Draws the Mermaid diagrams inside rendered content (HTML from
  `editor.getHTML()`, or any markup with `div[data-type="mermaid"] > pre >
  code`), port of the React `MermaidDiagrams`. Each diagram's SVG is added
  next to its source, which is hidden once the diagram renders and stays
  visible when it fails. Re-draws when the content or the light/dark mode
  changes.

  Props: `children` (the content snippet), `class`.

  ```svelte
  <MermaidDiagrams>{@html html}</MermaidDiagrams>
  ```
-->
<script lang="ts" module>
  import type { Snippet } from "svelte";

  import { renderCached } from "./render";
  import type { MermaidTheme } from "./render";

  export interface MermaidDiagramsProps {
    children?: Snippet;
    class?: string;
  }

  const SOURCE_SELECTOR = 'div[data-type="mermaid"] > pre > code';

  const SVG_CLASS =
    "ext-mermaid-svg flex justify-center overflow-auto ec-ext-mermaid-svg";

  const draw = async (
    block: HTMLElement,
    pre: HTMLElement,
    key: string,
    source: string,
    theme: MermaidTheme
  ) => {
    let output = block.querySelector<HTMLElement>(":scope > .ext-mermaid-svg");
    try {
      const svg = await renderCached(source, theme);
      if (block.dataset.mermaidKey !== key) {
        return;
      }
      if (!output) {
        output = document.createElement("div");
        output.className = SVG_CLASS;
        block.append(output);
      }
      output.innerHTML = svg;
      pre.hidden = true;
    } catch {
      output?.remove();
      pre.hidden = false;
    }
  };

  const drawAll = (root: HTMLElement, theme: MermaidTheme) => {
    for (const code of root.querySelectorAll<HTMLElement>(SOURCE_SELECTOR)) {
      const pre = code.parentElement;
      const block = pre?.parentElement;
      const source = code.textContent?.trim();
      if (!pre || !block || !source) {
        continue;
      }
      const key = `${theme}\n${source}`;
      if (block.dataset.mermaidKey === key) {
        continue;
      }
      block.dataset.mermaidKey = key;
      draw(block, pre, key, source, theme);
    }
  };
</script>

<script lang="ts">
  import { cn } from "../ui/utils";
  import { useMermaidTheme } from "./render";

  let { children, class: className }: MermaidDiagramsProps = $props();

  let ref = $state<HTMLDivElement | null>(null);
  const mermaidTheme = useMermaidTheme();
  const theme = $derived(mermaidTheme.current);

  $effect(() => {
    const root = ref;
    const current = theme;
    if (!root) {
      return;
    }
    drawAll(root, current);
    const observer = new MutationObserver(() => drawAll(root, current));
    observer.observe(root, {
      characterData: true,
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  });
</script>

<div bind:this={ref} class={cn("ext-mermaid-diagrams", className)}>
  {@render children?.()}
</div>
