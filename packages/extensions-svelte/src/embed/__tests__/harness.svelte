<script lang="ts">
  import { Editor } from "@tiptap/core";
  import type { Extensions } from "@tiptap/core";
  import { getAllContexts, onMount, untrack } from "svelte";
  import type { Component } from "svelte";

  import { rememberEditorContexts } from "../../core/editor-contexts";

  let {
    content,
    editable = true,
    extensions,
    onEditor,
    toolbar: Toolbar,
  }: {
    content: string;
    editable?: boolean;
    extensions: Extensions;
    onEditor: (editor: Editor) => void;
    toolbar?: Component<{ editor: Editor }>;
  } = $props();

  const contexts = getAllContexts();
  let element: HTMLDivElement | null = null;
  let editor = $state.raw<Editor | null>(null);

  onMount(() => {
    if (!element) {
      return;
    }
    const instance = new Editor({
      content: untrack(() => content),
      editable: untrack(() => editable),
      element: null,
      extensions: untrack(() => extensions),
    });
    const forget = rememberEditorContexts(instance, contexts);
    instance.mount(element);
    editor = instance;
    onEditor(instance);
    return () => {
      forget();
      instance.destroy();
    };
  });
</script>

{#if Toolbar && editor}
  <Toolbar {editor} />
{/if}
<div bind:this={element}></div>
