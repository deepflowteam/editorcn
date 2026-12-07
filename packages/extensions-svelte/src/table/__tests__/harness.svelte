<script lang="ts">
  import { Editor } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";
  import { onMount } from "svelte";

  import { Table } from "../index";
  import TableHoverOverlay from "../table-hover-overlay.svelte";
  import TableToolbar from "../toolbar.svelte";

  let {
    content,
    onEditor,
    withTable = true,
  }: {
    content: string;
    onEditor: (editor: Editor) => void;
    withTable?: boolean;
  } = $props();

  let editor: Editor | null = $state.raw(null);
  let element: HTMLDivElement | null = null;

  onMount(() => {
    const instance = new Editor({
      content,
      element: null,
      extensions: withTable ? [StarterKit, Table] : [StarterKit],
    });
    if (element) {
      instance.mount(element);
    }
    editor = instance;
    onEditor(instance);
    return () => {
      instance.destroy();
    };
  });
</script>

<TableToolbar {editor} class="toolbar-extra" />
<div class="editor-shell" style="position: relative;">
  <TableHoverOverlay {editor} />
  <div bind:this={element}></div>
</div>
