<script lang="ts">
  import type { SvelteNodeViewProps } from "../node-view.svelte";
  import NodeViewContent from "../node-view-content.svelte";
  import NodeViewWrapper from "../node-view-wrapper.svelte";
  import { useToolbar } from "../context";

  let { node, selected, updateAttributes }: SvelteNodeViewProps = $props();

  const toolbar = useToolbar();
</script>

<NodeViewWrapper class="test-box" data-tone={node.attrs.tone}>
  <button
    type="button"
    class="test-box-button"
    contenteditable="false"
    onclick={() => updateAttributes({ tone: "loud" })}
  >
    {node.attrs.tone}:{selected ? "selected" : "idle"}:{toolbar.labels.callout}
  </button>
  <NodeViewContent class="test-box-content" />
</NodeViewWrapper>
