<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  import { getNodeViewContext } from "./node-view-context";

  // The root element of a node view, like `NodeViewWrapper` in React.
  let {
    as = "div",
    children,
    style,
    ...restProps
  }: HTMLAttributes<HTMLElement> & { as?: string; children?: Snippet } =
    $props();

  const nodeView = getNodeViewContext();
</script>

<svelte:element
  this={as}
  {...restProps}
  data-node-view-wrapper=""
  ondragstart={nodeView.onDragStart}
  style="white-space: normal;{style ? ` ${style}` : ''}"
>
  {@render children?.()}
</svelte:element>
