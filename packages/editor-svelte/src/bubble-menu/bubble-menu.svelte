<script lang="ts" module>
  import type { Editor } from "@tiptap/core";
  import type { Snippet } from "svelte";

  export interface BubbleMenuProps {
    editor: Editor | null;
    /** Rendered before the built-in buttons. */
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

  import { registerPlugin, useMountedEditor } from "../core/editor.svelte";
  import { Separator } from "../ui";
  import ColorSelector from "./color-selector.svelte";
  import TextButtons, { getTextItems } from "./text-buttons.svelte";

  let { editor, children }: BubbleMenuProps = $props();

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

  const hasText = $derived(editor ? getTextItems(editor).length > 0 : false);
  const hasColor = $derived(
    editor?.extensionManager.extensions.some(
      (ext) => ext.name === "color" || ext.name === "highlight"
    ) ?? false
  );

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
  const pluginKey = new PluginKey("richTextEditorBubbleMenu");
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
    if (!(pluginEditor && (children || hasText || hasColor))) {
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

{#if editor && (children || hasText || hasColor) && hiddenFor === null}
  <div class="rte-bubble-menu flex ec-rte-bubble-menu items-center" {@attach portal}>
    {@render children?.()}
    {#if children && (hasText || hasColor)}
      <Separator />
    {/if}
    {#if hasText}
      <TextButtons {editor} />
    {/if}
    {#if hasText && hasColor}
      <Separator />
    {/if}
    {#if hasColor}
      <ColorSelector {editor} />
    {/if}
  </div>
{/if}
