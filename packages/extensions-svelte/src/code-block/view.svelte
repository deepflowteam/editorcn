<!--
  @component
  The code block node view, port of the React `CodeBlockView`: a Notion-style
  header (language menu, copy, caption, more actions), the editable code
  highlighted by the highlight plugin's decorations, an optional Mermaid
  preview and an optional caption.
-->
<script lang="ts" module>
  type Menu = "actions" | "language" | null;

  const TRAILING_CLASS = "ext-code-block-trailing ec-ext-code-block-trailing";

  const TOOLBAR_BUTTON_CLASS = "size-6 rounded-sm [&>svg]:size-3.5";

  const SWITCH_CLASS =
    "ext-code-block-switch relative ec-ext-code-block-switch after:absolute after:top-0.5 after:left-0.5 after:content-['']";
</script>

<script lang="ts">
  import Braces from "@lucide/svelte/icons/braces";
  import Captions from "@lucide/svelte/icons/captions";
  import Check from "@lucide/svelte/icons/check";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import Copy from "@lucide/svelte/icons/copy";
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import WrapText from "@lucide/svelte/icons/text-wrap";
  import { untrack } from "svelte";

  import { useToolbar } from "../core/context";
  import { useEditorState } from "../core/editor-state.svelte";
  import NodeViewContent from "../core/node-view-content.svelte";
  import NodeViewWrapper from "../core/node-view-wrapper.svelte";
  import type { SvelteNodeViewProps } from "../core/node-view.svelte";
  import Button from "../ui/button.svelte";
  import DropdownMenu from "../ui/dropdown-menu.svelte";
  import Popover from "../ui/popover.svelte";
  import ActionsMenu from "./actions-menu.svelte";
  import type { Action } from "./actions-menu.svelte";
  import LanguageMenu from "./language-menu.svelte";
  import {
    canFormat,
    formatCode,
    getLanguageLabel,
  } from "./languages";
  import MermaidPreview from "./mermaid-preview.svelte";

  let { node, editor, getPos, updateAttributes }: SvelteNodeViewProps =
    $props();

  const language = $derived(
    (node.attrs.language as string | null) || "plaintext"
  );
  const caption = $derived(node.attrs.caption as string | null);
  const code = $derived(node.textContent);
  const toolbar = useToolbar();
  const active = useEditorState(
    () => editor,
    (current) => {
      const pos = getPos();
      if (typeof pos !== "number") {
        return false;
      }
      const { from, to } = current.state.selection;
      return from > pos && to < pos + node.nodeSize;
    }
  );
  let editable = $state(untrack(() => editor.isEditable));
  let menu = $state<Menu>(null);
  let copied = $state(false);
  let viewWrap = $state<boolean>();
  const wrap = $derived(viewWrap ?? Boolean(node.attrs.wrap));
  let captionRef = $state<HTMLInputElement | null>(null);
  let focusCaption = false;

  const openMenu = (next: Menu) => (open: boolean) => {
    menu = open ? next : null;
  };

  $effect(() => {
    const current = editor;
    const sync = () => {
      editable = current.isEditable;
    };
    current.on("update", sync);
    return () => {
      current.off("update", sync);
    };
  });

  // Focuses a caption added from the menu once its input exists. Tracks
  // `captionRef` too, in case `bind:this` lands after this effect runs.
  $effect(() => {
    const input = captionRef;
    if (caption !== null && input && focusCaption) {
      focusCaption = false;
      input.focus();
    }
  });

  $effect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => {
      copied = false;
    }, 2000);
    return () => clearTimeout(timer);
  });

  const copy = async () => {
    menu = null;
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
    } catch {
      copied = false;
    }
  };

  const toggleWrap = () => {
    if (editable) {
      updateAttributes({ wrap: !wrap });
    } else {
      viewWrap = !wrap;
    }
  };

  const setLanguage = (value: string) => {
    menu = null;
    updateAttributes({ language: value });
  };

  const addCaption = () => {
    menu = null;
    if (caption === null) {
      focusCaption = true;
      updateAttributes({ caption: "" });
    } else {
      captionRef?.focus();
    }
  };

  const removeCaption = () => {
    updateAttributes({ caption: null });
    const pos = getPos();
    if (typeof pos === "number") {
      editor.commands.focus(pos + node.nodeSize - 1);
    }
  };

  const format = async () => {
    menu = null;
    let formatted = code;
    try {
      formatted = await formatCode(code, language);
    } catch {
      return;
    }
    const pos = getPos();
    if (formatted === code || typeof pos !== "number") {
      return;
    }
    const current = editor.state.doc.nodeAt(pos);
    if (current?.textContent !== code) {
      return;
    }
    editor
      .chain()
      .command(({ tr }) => {
        tr.insertText(formatted, pos + 1, pos + current.nodeSize - 1);
        return true;
      })
      .run();
  };

  const actions: Action[] = $derived([
    ...(editable
      ? [
          {
            icon: Captions,
            id: "caption",
            label: toolbar.labels.caption,
            onSelect: addCaption,
          },
        ]
      : []),
    {
      icon: Copy,
      id: "copy",
      label: toolbar.labels.copyCode,
      onSelect: copy,
    },
    {
      icon: WrapText,
      id: "wrap",
      label: toolbar.labels.wrapCode,
      onSelect: toggleWrap,
      trailing: wrapSwitch,
    },
    ...(editable
      ? [
          {
            icon: Braces,
            id: "language",
            label: toolbar.labels.language,
            onSelect: () => {
              menu = "language";
            },
            submenu: true,
            trailing: languageChevron,
          },
        ]
      : []),
    ...(editable && canFormat(language)
      ? [
          {
            icon: Sparkles,
            id: "format",
            label: toolbar.labels.formatCode,
            onSelect: format,
          },
        ]
      : []),
  ]);
</script>

{#snippet wrapSwitch()}
  <span
    class="{SWITCH_CLASS} {TRAILING_CLASS}"
    data-checked={wrap ? "" : undefined}
  ></span>
{/snippet}

{#snippet languageChevron()}
  <ChevronRight class={TRAILING_CLASS} />
{/snippet}

<NodeViewWrapper class="ext-code-block" data-language={language}>
  <div class="ext-code-block-box group/code-block">
    <div
      class="ext-code-block-header pointer-events-none absolute top-1.5 right-1.5 z-10 flex items-center ec-ext-code-block-header *:pointer-events-none group-hover/code-block:*:pointer-events-auto focus-within:*:pointer-events-auto data-active:*:pointer-events-auto data-open:*:pointer-events-auto"
      contenteditable="false"
      data-active={active.current ? "" : undefined}
      data-open={menu ? "" : undefined}
    >
      {#if editable}
        <DropdownMenu
          open={menu === "language"}
          onOpenChange={openMenu("language")}
        >
          {#snippet trigger(props)}
            <Button {...props} class="ext-code-block-lang ec-ext-code-block-lang">
              {getLanguageLabel(language)}
              <ChevronDown />
            </Button>
          {/snippet}
          <LanguageMenu value={language} onSelect={setLanguage} />
        </DropdownMenu>
      {:else}
        <span
          class="ext-code-block-lang inline-flex ec-ext-code-block-lang-static items-center"
        >
          {getLanguageLabel(language)}
        </span>
      {/if}
      <div class="ext-code-block-toolbar flex ec-ext-code-block-toolbar">
        <Button
          size="icon-sm"
          class={TOOLBAR_BUTTON_CLASS}
          tooltip={copied ? toolbar.labels.copied : toolbar.labels.copy}
          onclick={copy}
        >
          {#if copied}
            <Check />
          {:else}
            <Copy />
          {/if}
        </Button>
        {#if editable}
          <Button
            size="icon-sm"
            class={TOOLBAR_BUTTON_CLASS}
            tooltip={toolbar.labels.caption}
            onclick={addCaption}
          >
            <Captions />
          </Button>
        {/if}
        <Popover
          align="end"
          open={menu === "actions"}
          onOpenChange={openMenu("actions")}
        >
          {#snippet trigger(props)}
            <Button
              {...props}
              size="icon-sm"
              class={TOOLBAR_BUTTON_CLASS}
              tooltip={toolbar.labels.codeActions}
            >
              <Ellipsis />
            </Button>
          {/snippet}
          <ActionsMenu {actions} {language} onLanguage={setLanguage} />
        </Popover>
      </div>
    </div>
    <pre spellcheck={false}><NodeViewContent
        as="code"
        style="white-space: {wrap ? 'pre-wrap' : 'pre'};"
      /></pre>
    {#if language === "mermaid"}
      <MermaidPreview {code} />
    {/if}
  </div>
  {#if caption !== null}
    <div class="ext-code-block-caption" contenteditable="false">
      {#if editable}
        <input
          bind:this={captionRef}
          aria-label={toolbar.labels.caption}
          placeholder={toolbar.labels.captionPlaceholder}
          value={caption}
          oninput={(event) =>
            updateAttributes({ caption: event.currentTarget.value })}
          onkeydown={(event) => {
            if (event.key === "Backspace" && caption === "") {
              event.preventDefault();
              removeCaption();
            }
          }}
        />
      {:else}
        {caption}
      {/if}
    </div>
  {/if}
</NodeViewWrapper>
