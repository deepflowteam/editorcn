<script lang="ts">
  import { getAllContexts, untrack } from "svelte";

  import BottomBar from "./bottom-bar.svelte";
  import BubbleMenu from "./bubble-menu/bubble-menu.svelte";
  import { getBlockEditorContext } from "./core/context";
  import { rememberEditorContexts } from "./core/editor-contexts";
  import { useEditorState } from "./core/editor.svelte";
  import DragHandle from "./drag-handle.svelte";

  const context = getBlockEditorContext();
  let element = $state<HTMLDivElement | null>(null);

  // Let menus mounted outside this tree (the slash command list) read the
  // block editor's context.
  const contexts = getAllContexts();
  $effect(() => {
    const { editor } = context;
    return editor ? rememberEditorContexts(editor, contexts) : undefined;
  });

  // Only while the view is mounted and editable, like the React editor.
  const editable = useEditorState(
    () => context.editor,
    (editor) => (editor?.isEditable ? editor : null)
  );

  // Mount the editor's view into this element, like `EditorContent` in React.
  $effect(() => {
    const { editor } = context;
    const target = element;
    // No `isDestroyed` check: Tiptap reports an editor without a view (the
    // state `createEditor` starts in) as destroyed.
    if (!(editor && target)) {
      return;
    }
    // Mounting emits editor events synchronously; keep whatever state their
    // listeners read out of this effect's dependencies.
    untrack(() => editor.mount(target));
    return () => {
      untrack(() => editor.unmount());
    };
  });
</script>

<div class="block-editor relative flex flex-1 flex-col ec-block-editor">
  {#if editable.current}
    <DragHandle />
    <BubbleMenu editor={editable.current} />
  {/if}
  <div
    bind:this={element}
    class="block-editor-content editorcn-content flex-1 ec-block-editor-content"
    data-preset={context.preset}
    spellcheck={false}
  ></div>
  {#if editable.current}
    <BottomBar editor={editable.current} />
  {/if}
</div>
