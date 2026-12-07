<script lang="ts">
  import { Editor } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";
  import { onMount } from "svelte";

  import ToolbarProvider from "../../core/toolbar-provider.svelte";
  import { Markdown } from "../index";
  import MarkdownToolbar from "../toolbar.svelte";

  let {
    filename,
    markdown = true,
    onEditor,
  }: {
    filename?: string;
    markdown?: boolean;
    onEditor: (editor: Editor) => void;
  } = $props();

  let element: HTMLDivElement | null = null;
  let editor = $state.raw<Editor | null>(null);

  onMount(() => {
    const instance = new Editor({
      content: "<h1>Title</h1><p>Some <strong>bold</strong></p>",
      element: null,
      extensions: markdown ? [StarterKit, Markdown] : [StarterKit],
    });
    instance.mount(element as HTMLDivElement);
    editor = instance;
    onEditor(instance);
    return () => instance.destroy();
  });
</script>

<ToolbarProvider {editor} labels={{ copyMarkdown: "Copy as MD" }}>
  <MarkdownToolbar class="custom-trigger" {filename} />
</ToolbarProvider>
<div bind:this={element}></div>
