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
  import ColorSelector from "./color-selector.svelte";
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

  const hasText = $derived(editor ? getTextItems(editor).length > 0 : false);
  const hasColor = $derived(
    editor?.extensionManager.extensions.some(
      (ext) => ext.name === "color" || ext.name === "highlight"
    ) ?? false
  );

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
    if (!(pluginEditor && (hasText || hasColor))) {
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

{#if editor && (hasText || hasColor)}
  <div class="rte-bubble-menu flex h-10 animate-rte-bubble-pop-in rounded-lg border border-[color-mix(in_srgb,var(--border)_60%,transparent)] bg-popover px-1 text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] items-center" {@attach portal}>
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
