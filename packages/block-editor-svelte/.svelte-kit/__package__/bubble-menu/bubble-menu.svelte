<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  export interface BubbleMenuProps {
    editor: Editor | null;
  }
</script>

<script lang="ts">
  import { isTextSelection } from "@tiptap/core";
  import { BubbleMenuPlugin } from "@tiptap/extension-bubble-menu";
  import type { BubbleMenuPluginProps } from "@tiptap/extension-bubble-menu";
  import { PluginKey } from "@tiptap/pm/state";
  import type { Attachment } from "svelte/attachments";

  import { registerPlugin, useMountedEditor } from "../core/editor.svelte";
  import { Separator } from "../ui";
  import AlignSelector from "./align-selector.svelte";
  import ColorSelector from "./color-selector.svelte";
  import LinkSelector from "./link-selector.svelte";
  import NodeSelector from "./node-selector.svelte";
  import TextButtons, { getTextItems } from "./text-buttons.svelte";

  let { editor }: BubbleMenuProps = $props();

  const mounted = useMountedEditor(() => editor);

  const shouldShow: NonNullable<BubbleMenuPluginProps["shouldShow"]> = ({
    editor: ed,
    state,
  }) => {
    const { selection } = state;
    if (!ed.isEditable) {
      return false;
    }
    if (selection.empty || ed.isActive("codeBlock")) {
      return false;
    }
    if (!selection.empty && !isTextSelection(selection)) {
      return false;
    }
    return true;
  };

  type SectionId = "node" | "text" | "color" | "link" | "align";

  const sections = $derived.by((): SectionId[] => {
    if (!editor) {
      return [];
    }
    const current = editor;
    const has = (name: string) =>
      current.extensionManager.extensions.some((ext) => ext.name === name);
    return [
      { id: "node" as const, show: true },
      { id: "text" as const, show: getTextItems(current).length > 0 },
      { id: "color" as const, show: has("color") || has("highlight") },
      { id: "link" as const, show: has("link") },
      { id: "align" as const, show: has("textAlign") },
    ]
      .filter((section) => section.show)
      .map((section) => section.id);
  });

  // Like `BubbleMenu` from `@tiptap/react/menus`: the plugin positions a
  // detached element and appends it to the editor's parent while it is shown.
  // The menu's content is rendered here and moved into that element.
  const pluginKey = new PluginKey("bubbleMenu");
  let menuElement: HTMLDivElement | null = null;

  const getMenuElement = () => {
    if (!menuElement) {
      menuElement = document.createElement("div");
      menuElement.className = "z-50";
    }
    return menuElement;
  };

  const portal: Attachment<HTMLDivElement> = (node) => {
    getMenuElement().append(node);
  };

  $effect(() => {
    // Wait for the view: an unmounted editor ignores `unregisterPlugin`.
    const pluginEditor = mounted.current;
    if (!pluginEditor) {
      return;
    }

    const element = getMenuElement();
    element.style.visibility = "hidden";
    element.style.position = "absolute";

    const plugin = BubbleMenuPlugin({
      editor: pluginEditor,
      element,
      options: { offset: 8, placement: "top" },
      pluginKey,
      shouldShow,
    });

    registerPlugin(pluginEditor, plugin, pluginKey);

    return () => {
      pluginEditor.unregisterPlugin(pluginKey);
      window.requestAnimationFrame(() => {
        element.remove();
      });
    };
  });
</script>

{#if editor}
  <div
    class="block-editor-bubble-menu flex h-9 animate-block-editor-bubble-pop-in rounded-lg border border-border bg-popover px-1 shadow-[0_4px_16px_rgba(0,0,0,0.12)] items-center [@media(hover:none)_and_(pointer:coarse)]:hidden"
    {@attach portal}
  >
    {#each sections as section, index (section)}
      {#if index > 0}
        <Separator />
      {/if}
      {#if section === "node"}
        <NodeSelector {editor} />
      {:else if section === "text"}
        <TextButtons {editor} />
      {:else if section === "color"}
        <ColorSelector {editor} />
      {:else if section === "link"}
        <LinkSelector {editor} />
      {:else if section === "align"}
        <AlignSelector {editor} />
      {/if}
    {/each}
  </div>
{/if}
