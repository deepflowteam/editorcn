<script lang="ts">
  import { Editor } from "@tiptap/core";
  import type { AnyExtension } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";
  import { getAllContexts, onMount } from "svelte";

  import { rememberEditorContexts } from "../../core/editor-contexts";
  import { Callout } from "..";

  let {
    content,
    extensions = [Callout],
    onEditor,
  }: {
    content: string;
    extensions?: AnyExtension[];
    onEditor: (editor: Editor) => void;
  } = $props();

  const contexts = getAllContexts();
  let element = $state<HTMLDivElement | null>(null);

  onMount(() => {
    const editor = new Editor({
      content,
      element: null,
      extensions: [StarterKit.configure({ trailingNode: false }), ...extensions],
    });
    const forget = rememberEditorContexts(editor, contexts);
    if (element) {
      editor.mount(element);
    }
    onEditor(editor);
    return () => {
      forget();
      editor.destroy();
    };
  });
</script>

<div bind:this={element}></div>
