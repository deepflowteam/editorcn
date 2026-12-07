<script lang="ts">
  import {
    defaultComputePositionConfig,
    DragHandlePlugin,
    dragHandlePluginDefaultKey,
    normalizeNestedOptions,
  } from "@tiptap/extension-drag-handle";
  import type { Node } from "@tiptap/pm/model";
  import type { Attachment } from "svelte/attachments";

  import { getBlockEditorContext } from "./core/context";
  import { registerPlugin, useMountedEditor } from "./core/editor.svelte";
  import { AddBlockIcon } from "./icons/icons";

  const context = getBlockEditorContext();
  const mounted = useMountedEditor(() => context.editor);

  const DragHandleIcon = $derived(context.icons.dragHandleIcon);

  const computePositionConfig = {
    placement: "left-start",
    strategy: "absolute",
  } as const;

  // Like `DragHandle` from `@tiptap/extension-drag-handle-react`: the plugin
  // positions a detached element (inside a wrapper it appends next to the
  // editor), and the handle's content is rendered here and moved into it.
  let element: HTMLDivElement | null = null;

  const getElement = () => {
    if (!element) {
      element = document.createElement("div");
      element.className =
        "drag-handle flex h-6 gap-[0.12rem] rounded-sm bg-transparent text-muted-foreground opacity-0 [transition:background-color_150ms_ease-out,color_150ms_ease-out,opacity_150ms_ease-out,transform_100ms_ease-out,top_150ms_ease-out,left_150ms_ease-out] in-[.block-editor-content:hover]:opacity-100 hover:opacity-100 active:[transform:scale(0.9)] [&_.block-editor-drag-handle-icon]:size-[1.125rem] [&_.block-editor-drag-handle-icon_svg]:size-3.5 cursor-grab items-center active:cursor-grabbing [@media(hover:none)_and_(pointer:coarse)]:hidden [&_.block-editor-drag-handle-icon]:inline-flex [&_.block-editor-drag-handle-icon]:items-center [&_.block-editor-drag-handle-icon]:justify-center";
    }
    return element;
  };

  const portal: Attachment<HTMLElement> = (node) => {
    getElement().append(node);
    return () => node.remove();
  };

  let dragNode: { node: Node; pos: number } | null = null;

  $effect(() => {
    const editor = mounted.current;
    if (!editor) {
      return;
    }
    const target = getElement();
    target.style.visibility = "hidden";
    target.style.position = "absolute";
    target.dataset.dragging = "false";

    const { plugin, unbind } = DragHandlePlugin({
      computePositionConfig: {
        ...defaultComputePositionConfig,
        ...computePositionConfig,
      },
      editor,
      element: target,
      nestedOptions: normalizeNestedOptions(false),
      onNodeChange: ({ node, pos }) => {
        dragNode = node ? { node, pos } : null;
      },
      pluginKey: dragHandlePluginDefaultKey,
    });

    registerPlugin(editor, plugin, dragHandlePluginDefaultKey);

    return () => {
      editor.unregisterPlugin(dragHandlePluginDefaultKey);
      unbind();
    };
  });

  const add = () => {
    const editor = mounted.current;
    if (!(dragNode && editor)) {
      return;
    }
    const { node, pos } = dragNode;
    if (node.type.spec.code || node.isLeaf) {
      return;
    }
    editor
      .chain()
      .focus(pos + 1)
      .insertContent("/")
      .run();
  };
</script>

{#if mounted.current}
  <span class="contents" {@attach portal}>
    <button
      type="button"
      aria-label="Add block"
      class="block-editor-add-block inline-flex size-[1.125rem] rounded-sm border-none bg-transparent p-0 text-inherit [transition:background-color_100ms_ease-out,color_100ms_ease-out,transform_100ms_ease-out] hover:bg-accent hover:text-accent-foreground active:[transform:scale(0.9)] [&_svg]:size-3.5 cursor-pointer items-center justify-center"
      onclick={add}
      ondragstart={(event) => event.preventDefault()}
    >
      <AddBlockIcon />
    </button>
    <DragHandleIcon class="block-editor-drag-handle-icon" />
  </span>
{/if}
