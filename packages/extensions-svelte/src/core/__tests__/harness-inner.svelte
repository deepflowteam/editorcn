<script lang="ts">
  import { Editor, Node } from "@tiptap/core";
  import { StarterKit } from "@tiptap/starter-kit";
  import { getAllContexts, onMount } from "svelte";

  import { rememberEditorContexts } from "../editor-contexts";
  import { SvelteNodeViewRenderer } from "../node-view.svelte";
  import BoxView from "./box-view.svelte";

  let { onEditor }: { onEditor: (editor: Editor) => void } = $props();

  const Box = Node.create({
    addAttributes: () => ({ tone: { default: "quiet" } }),
    addNodeView: () => SvelteNodeViewRenderer(BoxView),
    content: "block+",
    group: "block",
    name: "box",
    parseHTML: () => [{ tag: "div[data-box]" }],
    renderHTML: ({ HTMLAttributes }) => ["div", { ...HTMLAttributes, "data-box": "" }, 0],
  });

  const contexts = getAllContexts();
  let element: HTMLDivElement | null = null;

  onMount(() => {
    if (!element) {
      return;
    }
    const target = element;
    const editor = new Editor({
      content: '<p>before</p><div data-box><p>inside</p></div>',
      element: null,
      extensions: [StarterKit, Box],
    });
    const forget = rememberEditorContexts(editor, contexts);
    editor.mount(target);
    onEditor(editor);
    return () => {
      forget();
      editor.destroy();
    };
  });
</script>

<div bind:this={element}></div>
