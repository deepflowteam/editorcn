<script lang="ts">
  import type { Editor } from "@tiptap/core";

  import ToolbarProvider from "../toolbar-provider.svelte";
  import Inner from "./harness-inner.svelte";

  let { onEditor }: { onEditor: (editor: Editor) => void } = $props();
</script>

<ToolbarProvider labels={{ callout: "Custom label" }}>
  <Inner {onEditor} />
</ToolbarProvider>
