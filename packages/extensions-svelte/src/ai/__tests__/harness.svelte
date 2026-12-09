<script lang="ts">
  import { Editor } from "@tiptap/core";
  import type { AnyExtension } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";
  import { onMount } from "svelte";

  import ToolbarProvider from "../../core/toolbar-provider.svelte";
  import AiBubbleButton from "../bubble-button.svelte";
  import AiMenu from "../menu.svelte";
  import AiToolbar from "../toolbar.svelte";

  let {
    content = "<p>Hello world</p>",
    extensions = [StarterKit],
    onEditor,
  }: {
    content?: string;
    extensions?: AnyExtension[];
    onEditor: (editor: Editor) => void;
  } = $props();

  let element: HTMLDivElement | null = null;
  let editor = $state.raw<Editor | null>(null);

  onMount(() => {
    const instance = new Editor({
      content,
      element: null,
      extensions,
    });
    instance.mount(element as HTMLDivElement);
    editor = instance;
    onEditor(instance);
    return () => {
      instance.destroy();
    };
  });
</script>

<ToolbarProvider {editor}>
  <AiToolbar class="ai-toolbar" />
  <AiBubbleButton class="ai-bubble" />
  <AiMenu />
</ToolbarProvider>
<div bind:this={element}></div>
