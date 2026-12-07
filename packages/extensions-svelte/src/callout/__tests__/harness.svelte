<script lang="ts">
  import type { AnyExtension, Editor } from "@tiptap/core";

  import ToolbarProvider from "../../core/toolbar-provider.svelte";
  import CalloutToolbar from "../toolbar.svelte";
  import Inner from "./harness-inner.svelte";

  let {
    content,
    extensions,
    onEditor,
  }: {
    content: string;
    extensions?: AnyExtension[];
    onEditor: (editor: Editor) => void;
  } = $props();

  let editor = $state.raw<Editor | null>(null);

  const handleEditor = (instance: Editor) => {
    editor = instance;
    onEditor(instance);
  };
</script>

<ToolbarProvider {editor}>
  <CalloutToolbar class="test-callout-toolbar" />
  <Inner {content} {extensions} onEditor={handleEditor} />
</ToolbarProvider>
