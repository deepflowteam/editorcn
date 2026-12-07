<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  import { DEFAULT_ICONS } from "../icons/icons";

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
      icon: DEFAULT_ICONS.boldIcon,
      isActive: (s: TextSelectorResult) => s.isBold,
      mark: "bold",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as ToggleableChain).toggleItalic().run(),
      icon: DEFAULT_ICONS.italicIcon,
      isActive: (s: TextSelectorResult) => s.isItalic,
      mark: "italic",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as ToggleableChain).toggleUnderline().run(),
      icon: DEFAULT_ICONS.underlineIcon,
      isActive: (s: TextSelectorResult) => s.isUnderline,
      mark: "underline",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as ToggleableChain).toggleStrike().run(),
      icon: DEFAULT_ICONS.strikethroughIcon,
      isActive: (s: TextSelectorResult) => s.isStrike,
      mark: "strike",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as ToggleableChain).toggleCode().run(),
      icon: DEFAULT_ICONS.codeIcon,
      isActive: (s: TextSelectorResult) => s.isCode,
      mark: "code",
    },
  ];

  export const getTextItems = (editor: Editor) =>
    textItems.filter((item) => Boolean(editor.schema.marks[item.mark]));
</script>

<script lang="ts">
  import { useEditorState } from "../core/editor.svelte";
  import { Button, ButtonGroup } from "../ui";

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

<ButtonGroup>
  {#each items as item (item.mark)}
    <Button
      active={item.isActive(editorState.current)}
      onmousedown={(e) => e.preventDefault()}
      onclick={() => item.command(editor)}
    >
      <item.icon />
    </Button>
  {/each}
</ButtonGroup>
