<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  import { DEFAULT_ICONS, Heading1, Heading2, Heading3 } from "../icons/icons";
  import type { IconComponent } from "../icons/icon-types";

  interface SelectorResult {
    isParagraph: boolean;
    isHeading1: boolean;
    isHeading2: boolean;
    isHeading3: boolean;
    isBulletList: boolean;
    isOrderedList: boolean;
    isTaskList: boolean;
    isBlockquote: boolean;
    isCodeBlock: boolean;
  }

  interface NodeItem {
    command: (editor: Editor) => void;
    icon: IconComponent;
    isActive: (state: SelectorResult) => boolean;
    name: string;
  }

  interface NodeChain {
    run(): boolean;
    setParagraph(): NodeChain;
    toggleBlockquote(): NodeChain;
    toggleBulletList(): NodeChain;
    toggleCodeBlock(): NodeChain;
    toggleHeading(options: { level: number }): NodeChain;
    toggleOrderedList(): NodeChain;
    toggleTaskList(): NodeChain;
  }

  const nodeItems: NodeItem[] = [
    {
      command: (e) => (e.chain().focus() as unknown as NodeChain).setParagraph().run(),
      icon: DEFAULT_ICONS.slashTextIcon,
      isActive: (s) =>
        s.isParagraph &&
        !s.isBulletList &&
        !s.isOrderedList &&
        !s.isTaskList &&
        !s.isBlockquote &&
        !s.isCodeBlock,
      name: "Text",
    },
    {
      command: (e) =>
        (e.chain().focus() as unknown as NodeChain).toggleHeading({ level: 1 }).run(),
      icon: Heading1,
      isActive: (s) => s.isHeading1,
      name: "Heading 1",
    },
    {
      command: (e) =>
        (e.chain().focus() as unknown as NodeChain).toggleHeading({ level: 2 }).run(),
      icon: Heading2,
      isActive: (s) => s.isHeading2,
      name: "Heading 2",
    },
    {
      command: (e) =>
        (e.chain().focus() as unknown as NodeChain).toggleHeading({ level: 3 }).run(),
      icon: Heading3,
      isActive: (s) => s.isHeading3,
      name: "Heading 3",
    },
    {
      command: (e) => (e.chain().focus() as unknown as NodeChain).toggleBulletList().run(),
      icon: DEFAULT_ICONS.slashBulletListIcon,
      isActive: (s) => s.isBulletList,
      name: "Bullet List",
    },
    {
      command: (e) => (e.chain().focus() as unknown as NodeChain).toggleOrderedList().run(),
      icon: DEFAULT_ICONS.slashOrderedListIcon,
      isActive: (s) => s.isOrderedList,
      name: "Numbered List",
    },
    {
      command: (e) => (e.chain().focus() as unknown as NodeChain).toggleTaskList().run(),
      icon: DEFAULT_ICONS.slashTaskListIcon,
      isActive: (s) => s.isTaskList,
      name: "To-do List",
    },
    {
      command: (e) => (e.chain().focus() as unknown as NodeChain).toggleBlockquote().run(),
      icon: DEFAULT_ICONS.slashBlockquoteIcon,
      isActive: (s) => s.isBlockquote,
      name: "Quote",
    },
    {
      command: (e) => (e.chain().focus() as unknown as NodeChain).toggleCodeBlock().run(),
      icon: DEFAULT_ICONS.slashCodeBlockIcon,
      isActive: (s) => s.isCodeBlock,
      name: "Code Block",
    },
  ];
</script>

<script lang="ts">
  import { useEditorState } from "../core/editor.svelte";
  import {
    Button,
    Dropdown,
    DropdownIcon,
    DropdownItem,
    DropdownSeparator,
    Overlay,
  } from "../ui";
  import { copyBlock, deleteBlock } from "./utils";

  let { editor }: { editor: Editor } = $props();

  let open = $state(false);

  const editorState = useEditorState(
    () => editor,
    (ed) => ({
      isBlockquote: ed?.isActive("blockquote") ?? false,
      isBulletList: ed?.isActive("bulletList") ?? false,
      isCodeBlock: ed?.isActive("codeBlock") ?? false,
      isHeading1: ed?.isActive("heading", { level: 1 }) ?? false,
      isHeading2: ed?.isActive("heading", { level: 2 }) ?? false,
      isHeading3: ed?.isActive("heading", { level: 3 }) ?? false,
      isOrderedList: ed?.isActive("orderedList") ?? false,
      isParagraph: ed?.isActive("paragraph") ?? false,
      isTaskList: ed?.isActive("taskList") ?? false,
    })
  );

  const activeItems = $derived(nodeItems.filter((i) => i.isActive(editorState.current)));
  const activeName = $derived(
    activeItems.length > 1 ? "Multiple" : (activeItems[0]?.name ?? "Text")
  );
  const ActiveIcon = $derived(activeItems.length === 1 ? activeItems[0]?.icon : null);
  const ArrowIcon = DEFAULT_ICONS.dropdownArrowIcon;
  const CopyIcon = DEFAULT_ICONS.copyIcon;
  const DeleteIcon = DEFAULT_ICONS.deleteIcon;
</script>

<div style="position: relative;">
  <Button onmousedown={(e) => e.preventDefault()} onclick={() => (open = !open)}>
    {#if ActiveIcon}
      <DropdownIcon><ActiveIcon /></DropdownIcon>
    {/if}
    <span
      class="block-editor-bubble-btn-text ec-block-editor-bubble-btn-text overflow-hidden text-ellipsis"
    >
      {activeName}
    </span>
    <ArrowIcon />
  </Button>
  {#if open}
    <Overlay
      onclick={() => (open = false)}
      onkeydown={(e) => {
        if (e.key === "Escape") {
          open = false;
        }
      }}
    />
    <Dropdown>
      {#each nodeItems as item, i (i)}
        <DropdownItem
          active={item.isActive(editorState.current)}
          onmousedown={(e) => e.preventDefault()}
          onclick={() => {
            item.command(editor);
            open = false;
          }}
        >
          <DropdownIcon><item.icon /></DropdownIcon>
          <span>{item.name}</span>
        </DropdownItem>
      {/each}
      <DropdownSeparator />
      <DropdownItem
        onmousedown={(e) => e.preventDefault()}
        onclick={() => {
          void copyBlock(editor);
          open = false;
        }}
      >
        <DropdownIcon><CopyIcon /></DropdownIcon>
        <span>Copy</span>
      </DropdownItem>
      <DropdownItem
        danger
        onmousedown={(e) => e.preventDefault()}
        onclick={() => {
          deleteBlock(editor);
          open = false;
        }}
      >
        <DropdownIcon><DeleteIcon /></DropdownIcon>
        <span>Delete</span>
      </DropdownItem>
    </Dropdown>
  {/if}
</div>
