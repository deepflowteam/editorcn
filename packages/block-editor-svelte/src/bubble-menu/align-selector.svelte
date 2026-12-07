<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  import { DEFAULT_ICONS } from "../icons/icons";

  interface AlignSelectorResult {
    isAlignLeft: boolean;
    isAlignCenter: boolean;
    isAlignRight: boolean;
  }

  interface AlignableChain {
    run(): boolean;
    setTextAlign(alignment: "center" | "left" | "right"): AlignableChain;
  }

  const alignItems = [
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as AlignableChain).setTextAlign("left").run(),
      icon: DEFAULT_ICONS.alignLeftIcon,
      isActive: (s: AlignSelectorResult) => s.isAlignLeft,
      label: "Left",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as AlignableChain).setTextAlign("center").run(),
      icon: DEFAULT_ICONS.alignCenterIcon,
      isActive: (s: AlignSelectorResult) => s.isAlignCenter,
      label: "Center",
    },
    {
      command: (e: Editor) =>
        (e.chain().focus() as unknown as AlignableChain).setTextAlign("right").run(),
      icon: DEFAULT_ICONS.alignRightIcon,
      isActive: (s: AlignSelectorResult) => s.isAlignRight,
      label: "Right",
    },
  ];
</script>

<script lang="ts">
  import { useEditorState } from "../core/editor.svelte";
  import { Button, Dropdown, DropdownIcon, DropdownItem, Overlay } from "../ui";

  let { editor }: { editor: Editor } = $props();

  let open = $state(false);

  const editorState = useEditorState(
    () => editor,
    (ed) => ({
      isAlignCenter: ed?.isActive({ textAlign: "center" }) ?? false,
      isAlignLeft:
        !ed?.isActive({ textAlign: "center" }) && !ed?.isActive({ textAlign: "right" }),
      isAlignRight: ed?.isActive({ textAlign: "right" }) ?? false,
    })
  );

  const ActiveIcon = $derived(
    alignItems.find((i) => i.isActive(editorState.current))?.icon ??
      DEFAULT_ICONS.alignLeftIcon
  );
  const ArrowIcon = DEFAULT_ICONS.dropdownArrowIcon;
</script>

<div style="position: relative;">
  <Button onmousedown={(e) => e.preventDefault()} onclick={() => (open = !open)}>
    <DropdownIcon>
      <ActiveIcon />
    </DropdownIcon>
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
    <Dropdown align="align" style="left: auto; right: 0px;">
      {#each alignItems as item, i (i)}
        <DropdownItem
          active={item.isActive(editorState.current)}
          onmousedown={(e) => e.preventDefault()}
          onclick={() => {
            item.command(editor);
            open = false;
          }}
        >
          <DropdownIcon><item.icon /></DropdownIcon>
          <span>{item.label}</span>
        </DropdownItem>
      {/each}
    </Dropdown>
  {/if}
</div>
