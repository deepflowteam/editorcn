<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  interface TextSelectorResult {
    isBold: boolean;
    isItalic: boolean;
    isUnderline: boolean;
    isStrike: boolean;
    isCode: boolean;
  }

  interface ToggleableChain {
    run(): boolean;
    toggleBold(): ToggleableChain;
    toggleCode(): ToggleableChain;
    toggleItalic(): ToggleableChain;
    toggleStrike(): ToggleableChain;
    toggleUnderline(): ToggleableChain;
  }

  const textItems = [
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as ToggleableChain).toggleBold().run(),
      isActive: (s: TextSelectorResult) => s.isBold,
      mark: "bold",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as ToggleableChain).toggleItalic().run(),
      isActive: (s: TextSelectorResult) => s.isItalic,
      mark: "italic",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as ToggleableChain).toggleUnderline().run(),
      isActive: (s: TextSelectorResult) => s.isUnderline,
      mark: "underline",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as ToggleableChain).toggleStrike().run(),
      isActive: (s: TextSelectorResult) => s.isStrike,
      mark: "strike",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as ToggleableChain).toggleCode().run(),
      isActive: (s: TextSelectorResult) => s.isCode,
      mark: "code",
    },
  ];

  export const getTextItems = (editor: Editor) =>
    textItems.filter((item) => Boolean(editor.schema.marks[item.mark]));
</script>

<script lang="ts">
  import { useEditorState } from "../core/editor.svelte";
  import { Button, ButtonGroup, Icon } from "../ui";

  let { editor }: { editor: Editor } = $props();

  const editorState = useEditorState(
    () => editor,
    (ed) => ({
      isBold: ed?.isActive("bold") ?? false,
      isCode: ed?.isActive("code") ?? false,
      isItalic: ed?.isActive("italic") ?? false,
      isStrike: ed?.isActive("strike") ?? false,
      isUnderline: ed?.isActive("underline") ?? false,
    })
  );

  const items = $derived(getTextItems(editor));
</script>

{#snippet svg(mark: string)}
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="rte-editor-icon"
  >
    {#if mark === "bold"}
      <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
      <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z" />
    {:else if mark === "italic"}
      <line x1="19" y1="4" x2="10" y2="4" />
      <line x1="14" y1="20" x2="5" y2="20" />
      <line x1="15" y1="4" x2="9" y2="20" />
    {:else if mark === "underline"}
      <path d="M6 4v6a6 6 0 0 0 12 0V4" />
      <line x1="4" y1="20" x2="20" y2="20" />
    {:else if mark === "strike"}
      <path d="M16 4H9.5a3.5 3.5 0 0 0-2.9 5.4" />
      <path d="M14.5 14.6a3.5 3.5 0 0 1-2.9 5.4H8" />
      <line x1="4" y1="12" x2="20" y2="12" />
    {:else if mark === "code"}
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    {/if}
  </svg>
{/snippet}

<ButtonGroup>
  {#each items as item (item.mark)}
    <Button
      active={item.isActive(editorState.current)}
      onmousedown={(e) => e.preventDefault()}
      onclick={() => item.command(editor)}
    >
      <Icon>
        {@render svg(item.mark)}
      </Icon>
    </Button>
  {/each}
</ButtonGroup>
