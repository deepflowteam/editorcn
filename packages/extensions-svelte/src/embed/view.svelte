<script lang="ts" module>
  import type { EmbedAttributes } from "./types";
  import { getYouTubeId } from "./utils";

  const hasMedia = ({ node, uri }: EmbedAttributes) =>
    Boolean(uri) && (node !== "youtube" || Boolean(getYouTubeId(uri ?? "")));
</script>

<script lang="ts">
  import { useEditable } from "../core/editor-state.svelte";
  import type { SvelteNodeViewProps } from "../core/node-view.svelte";
  import EmbedBlock from "./block.svelte";
  import EmbedPlaceholder from "./placeholder.svelte";

  let {
    deleteNode,
    editor,
    getPos,
    node,
    selected,
    updateAttributes,
  }: SvelteNodeViewProps = $props();

  const editable = useEditable(() => editor);
  const attrs = $derived(node.attrs as EmbedAttributes);

  const guardedDelete = () => {
    if (editor.isEditable) {
      deleteNode();
    }
  };

  const guardedUpdate = (attributes: Partial<EmbedAttributes>) => {
    if (editor.isEditable) {
      updateAttributes(attributes);
    }
  };
</script>

{#if hasMedia(attrs)}
  <EmbedBlock
    {attrs}
    deleteNode={guardedDelete}
    editable={editable.current}
    {editor}
    {getPos}
    {node}
    {selected}
    updateAttributes={guardedUpdate}
  />
{:else if editable.current}
  <EmbedPlaceholder
    {attrs}
    {selected}
    updateAttributes={guardedUpdate}
  />
{/if}
