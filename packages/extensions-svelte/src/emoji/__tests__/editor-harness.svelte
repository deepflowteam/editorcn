<script lang="ts">
  import { Editor } from "@tiptap/core";
  import type { AnyExtension } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";
  import { getAllContexts, onMount } from "svelte";

  import { rememberEditorContexts } from "../../core/editor-contexts";
  import ToolbarProvider from "../../core/toolbar-provider.svelte";
  import EmojiToolbar from "../toolbar.svelte";
  import { Emoji } from "../index";

  let {
    editable = true,
    extensions = [StarterKit, Emoji],
    onEditor,
    toolbar = false,
  }: {
    editable?: boolean;
    extensions?: AnyExtension[];
    onEditor: (editor: Editor) => void;
    toolbar?: boolean;
  } = $props();

  const contexts = getAllContexts();
  let element: HTMLDivElement | null = null;
  let editor = $state.raw<Editor | null>(null);

  onMount(() => {
    const instance = new Editor({
      content: "<p></p>",
      editable,
      element: null,
      extensions,
    });
    const forget = rememberEditorContexts(instance, contexts);
    instance.mount(element as HTMLDivElement);
    editor = instance;
    onEditor(instance);
    return () => {
      forget();
      instance.destroy();
    };
  });
</script>

{#if toolbar}
  <ToolbarProvider labels={{ emoji: "Insert emoji" }}>
    <EmojiToolbar {editor} class="custom-trigger" />
  </ToolbarProvider>
{/if}
<div bind:this={element}></div>
