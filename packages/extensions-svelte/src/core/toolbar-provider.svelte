<script lang="ts">
  import type { Editor } from "@tiptap/core";
  import type { Snippet } from "svelte";

  import { setToolbarContext } from "./context";
  import { DEFAULT_EXTENSION_LABELS } from "./labels";
  import type { ExtensionLabels } from "./labels";

  // Gives extension toolbars and node views below it an editor and labels.
  let {
    children,
    editor = null,
    labels,
  }: {
    children?: Snippet;
    editor?: Editor | null;
    labels?: Partial<ExtensionLabels>;
  } = $props();

  const merged = $derived({ ...DEFAULT_EXTENSION_LABELS, ...labels });

  setToolbarContext({
    get editor() {
      return editor;
    },
    get labels() {
      return merged;
    },
  });
</script>

{@render children?.()}
