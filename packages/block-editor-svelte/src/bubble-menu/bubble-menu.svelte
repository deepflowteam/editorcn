<script lang="ts" module>
  import type { Editor } from "@tiptap/core";
  import type { Snippet } from "svelte";

  export interface BubbleMenuProps {
    editor: Editor | null;
    /** Rendered first. Defaults to the root's `bubbleMenuItems`. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { isTextSelection } from "@tiptap/core";
  import { BubbleMenuPlugin } from "@tiptap/extension-bubble-menu";
  import type { BubbleMenuPluginProps } from "@tiptap/extension-bubble-menu";
  import { PluginKey } from "@tiptap/pm/state";
  import type { Selection, Transaction } from "@tiptap/pm/state";
  import { untrack } from "svelte";
  import type { Attachment } from "svelte/attachments";

  import { findBlockEditorContext } from "../core/context";
  import { registerPlugin, useMountedEditor } from "../core/editor.svelte";
  import { Separator } from "../ui";
  import AlignSelector from "./align-selector.svelte";
  import ColorSelector from "./color-selector.svelte";
  import LinkSelector from "./link-selector.svelte";
  import NodeSelector from "./node-selector.svelte";
  import TextButtons, { getTextItems } from "./text-buttons.svelte";

  let { editor, children }: BubbleMenuProps = $props();

  const context = findBlockEditorContext();
  const items = $derived(children ?? context?.bubbleMenuItems);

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

  type SectionId = "items" | "node" | "text" | "color" | "link" | "align";

  const sections = $derived.by((): SectionId[] => {
    if (!editor) {
      return [];
    }
    const current = editor;
    const has = (name: string) =>
      current.extensionManager.extensions.some((ext) => ext.name === name);
    return [
      { id: "items" as const, show: Boolean(items) },
      { id: "node" as const, show: true },
      { id: "text" as const, show: getTextItems(current).length > 0 },
      { id: "color" as const, show: has("color") || has("highlight") },
      { id: "link" as const, show: has("link") },
      { id: "align" as const, show: has("textAlign") },
    ]
      .filter((section) => section.show)
      .map((section) => section.id);
  });

  // Hidden until the selection changes after a transaction that asks for it,
  // such as opening the AI menu.
  const HIDE_BUBBLE_MENU_META = "hideBubbleMenu";
  let hiddenFor = $state.raw<Selection | null>(null);

  $effect(() => {
    const current = editor;
    if (!current) {
      return;
    }
    const hide = ({ transaction }: { transaction: Transaction }) => {
      untrack(() => {
        if (transaction.getMeta(HIDE_BUBBLE_MENU_META)) {
          hiddenFor = transaction.selection;
        } else if (hiddenFor && !hiddenFor.eq(transaction.selection)) {
          hiddenFor = null;
        }
      });
    };
    current.on("transaction", hide);
    return () => {
      current.off("transaction", hide);
    };
  });

  // Like `BubbleMenu` from `@tiptap/react/menus`: the plugin positions a
  // detached element and appends it to the editor's parent while it is shown.
  // The menu's content is rendered here and moved into that element.
  const pluginKey = new PluginKey("blockEditorBubbleMenu");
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

{#if editor && hiddenFor === null}
  <div
    class="block-editor-bubble-menu flex ec-block-editor-bubble-menu items-center [@media(hover:none)_and_(pointer:coarse)]:hidden"
    {@attach portal}
  >
    {#each sections as section, index (section)}
      {#if index > 0}
        <Separator />
      {/if}
      {#if section === "items"}
        {@render items?.()}
      {:else if section === "node"}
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
