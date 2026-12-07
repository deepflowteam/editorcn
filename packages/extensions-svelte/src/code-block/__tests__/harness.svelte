<script lang="ts">
  import { Editor } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";
  import { getAllContexts, onMount } from "svelte";

  import { rememberEditorContexts } from "../../core/editor-contexts";
  import { CodeBlock } from "../index";

  let {
    content,
    onEditor,
  }: { content: string; onEditor: (editor: Editor) => void } = $props();

  const contexts = getAllContexts();
  let element = $state<HTMLDivElement>();

  onMount(() => {
    const editor = new Editor({
      content,
      element: null,
      extensions: [StarterKit.configure({ codeBlock: false }), CodeBlock],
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
