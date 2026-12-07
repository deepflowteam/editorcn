<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  import { getNodeViewContext } from "./node-view-context";

  // Where ProseMirror's editable content goes, like `NodeViewContent` in
  // React. It has no children of its own.
  let {
    as = "div",
    style,
    ...restProps
  }: HTMLAttributes<HTMLElement> & { as?: string } = $props();

  const nodeView = getNodeViewContext();
</script>

<svelte:element
  this={as}
  {...restProps}
  data-node-view-content=""
  style="white-space: pre-wrap;{style ? ` ${style}` : ''}"
  {@attach nodeView.content}
></svelte:element>
