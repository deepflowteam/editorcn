<script lang="ts">
  import { Editor } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";
  import { getAllContexts, onMount } from "svelte";

  import { rememberEditorContexts } from "../../core/editor-contexts";
  import { Mention } from "../index";
  import type { MentionItem, MentionOptions } from "../index";

  let {
    customItem = false,
    onEditor,
    options = {},
  }: {
    customItem?: boolean;
    onEditor: (editor: Editor) => void;
    options?: Partial<MentionOptions>;
  } = $props();

  const contexts = getAllContexts();
  let element: HTMLDivElement | null = null;

  onMount(() => {
    const editor = new Editor({
      content: "<p></p>",
      element: null,
      extensions: [
        StarterKit,
        Mention.configure({
          debounce: 0,
          ...options,
          ...(customItem && { renderItem: custom }),
        }),
      ],
    });
    const forget = rememberEditorContexts(editor, contexts);
    editor.mount(element as HTMLDivElement);
    onEditor(editor);
    return () => {
      forget();
      editor.destroy();
    };
  });
</script>

{#snippet custom(item: MentionItem)}
  <span class="custom-item">{item.label} ({item.id})</span>
{/snippet}

<div bind:this={element}></div>
