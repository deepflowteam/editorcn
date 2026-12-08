<script lang="ts">
  import {
    getRichTextEditorContext,
    RichTextEditor,
  } from "@editorcn/editor-svelte";
  import AlignLeft from "@lucide/svelte/icons/align-left";
  import Ban from "@lucide/svelte/icons/ban";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import CodeXml from "@lucide/svelte/icons/code-xml";
  import ImageIcon from "@lucide/svelte/icons/image";
  import IndentDecrease from "@lucide/svelte/icons/indent-decrease";
  import IndentIncrease from "@lucide/svelte/icons/indent-increase";
  import ListTodo from "@lucide/svelte/icons/list-todo";
  import Minus from "@lucide/svelte/icons/minus";
  import Plus from "@lucide/svelte/icons/plus";
  import Quote from "@lucide/svelte/icons/quote";
  import TableIcon from "@lucide/svelte/icons/table";
  import type { ChainedCommands, Editor } from "@tiptap/core";

  import { buttonVariants } from "$lib/components/ui/button/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import * as Popover from "$lib/components/ui/popover/index.js";
  import * as Tooltip from "$lib/components/ui/tooltip/index.js";
  import { cn } from "$lib/utils.js";

  import {
    ACTIVE_ITEM,
    ALIGNMENTS,
    CANVAS,
    FONTS,
    HIGHLIGHTS,
    SCROLL_SHADOWS,
    TEXT_COLORS,
    TEXT_STYLES,
  } from "./constants";
  import type { EditorSnapshot } from "./utils";

  let {
    editor,
    state,
  }: {
    editor: Editor | null;
    state: EditorSnapshot | null;
  } = $props();

  // The editor's shared tooltip, like `RichTextEditor.Tooltip` in React.
  const { tooltip } = getRichTextEditorContext();

  const setTextStyle = (next: string) => {
    const level = Number(next) as 0 | 1 | 2 | 3;
    const chain = editor?.chain().focus();
    (level ? chain?.setHeading({ level }) : chain?.setParagraph())?.run();
  };

  const setFont = (next: string) => {
    const chain = editor?.chain().focus();
    (next ? chain?.setFontFamily(next) : chain?.unsetFontFamily())?.run();
  };

  const run = (command: (chain: ChainedCommands) => void) => {
    if (editor) {
      command(editor.chain().focus());
    }
  };

  const insertItems = [
    {
      Icon: ImageIcon,
      label: "Image",
      onSelect: () => run((c) => c.insertImagePlaceholder().run()),
    },
    {
      Icon: TableIcon,
      label: "Table",
      onSelect: () =>
        run((c) =>
          c.insertTable({ cols: 3, rows: 3, withHeaderRow: true }).run()
        ),
    },
    {
      Icon: Quote,
      label: "Quote",
      onSelect: () => run((c) => c.toggleBlockquote().run()),
    },
    {
      Icon: CodeXml,
      label: "Code block",
      onSelect: () => run((c) => c.toggleCodeBlock().run()),
    },
    {
      Icon: Minus,
      label: "Divider",
      onSelect: () => run((c) => c.setHorizontalRule().run()),
    },
  ];

  const listCommand = (command: "liftListItem" | "sinkListItem") => {
    const chain = editor?.chain().focus();
    (editor?.can()[command]("listItem")
      ? chain?.[command]("listItem")
      : chain?.[command]("taskItem")
    )?.run();
  };
</script>

{#snippet textStyleMenu(value: string)}
  <DropdownMenu.Root>
    <Tooltip.Trigger tether={tooltip} payload="Text style">
      {#snippet child({ props })}
        <DropdownMenu.Trigger
          {...props}
          class={cn(
            buttonVariants({
              class: "h-8 w-[6.5rem] justify-between px-2 text-[13px]",
              size: "sm",
              variant: "ghost",
            })
          )}
        >
          {TEXT_STYLES.find((s) => s.value === value)?.label}
          <ChevronDown class="text-muted-foreground size-3.5" />
        </DropdownMenu.Trigger>
      {/snippet}
    </Tooltip.Trigger>
    <DropdownMenu.Content align="start" class="min-w-32 p-1">
      <DropdownMenu.RadioGroup
        class="flex flex-col gap-0.5"
        {value}
        onValueChange={setTextStyle}
      >
        {#each TEXT_STYLES as style (style.value)}
          <DropdownMenu.RadioItem
            class={cn(ACTIVE_ITEM, style.className)}
            value={style.value}
          >
            {style.label}
          </DropdownMenu.RadioItem>
        {/each}
      </DropdownMenu.RadioGroup>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}

{#snippet alignMenu(value: string)}
  {@const Icon = ALIGNMENTS.find((a) => a.value === value)?.Icon ?? AlignLeft}
  <DropdownMenu.Root>
    <Tooltip.Trigger tether={tooltip} payload="Text alignment">
      {#snippet child({ props })}
        <DropdownMenu.Trigger
          {...props}
          aria-label="Text alignment"
          class={cn(
            buttonVariants({
              class: "text-muted-foreground h-8 gap-0.5 px-1.5",
              size: "sm",
              variant: "ghost",
            })
          )}
        >
          <Icon />
          <ChevronDown class="size-3!" />
        </DropdownMenu.Trigger>
      {/snippet}
    </Tooltip.Trigger>
    <DropdownMenu.Content align="end" class="min-w-28 p-1">
      <DropdownMenu.RadioGroup
        class="flex flex-col gap-0.5"
        {value}
        onValueChange={(next) => editor?.chain().focus().setTextAlign(next).run()}
      >
        {#each ALIGNMENTS as { Icon: ItemIcon, label, value: v } (v)}
          <DropdownMenu.RadioItem class={ACTIVE_ITEM} value={v}>
            <ItemIcon />
            {label}
          </DropdownMenu.RadioItem>
        {/each}
      </DropdownMenu.RadioGroup>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}

{#snippet fontMenu(value: string)}
  <DropdownMenu.Root>
    <Tooltip.Trigger tether={tooltip} payload="Font">
      {#snippet child({ props })}
        <DropdownMenu.Trigger
          {...props}
          aria-label="Font"
          class={cn(
            buttonVariants({
              class: "h-8 w-[4.5rem] justify-between px-2 text-[13px]",
              size: "sm",
              variant: "ghost",
            })
          )}
        >
          <span style:font-family={value || undefined}>
            {FONTS.find((f) => f.value === value)?.label ?? "Sans"}
          </span>
          <ChevronDown class="text-muted-foreground size-3.5" />
        </DropdownMenu.Trigger>
      {/snippet}
    </Tooltip.Trigger>
    <DropdownMenu.Content align="start" class="min-w-28 p-1">
      <DropdownMenu.RadioGroup
        class="flex flex-col gap-0.5"
        {value}
        onValueChange={setFont}
      >
        {#each FONTS as font (font.label)}
          <DropdownMenu.RadioItem
            class={ACTIVE_ITEM}
            style={font.value ? `font-family: ${font.value}` : undefined}
            value={font.value}
          >
            {font.label}
          </DropdownMenu.RadioItem>
        {/each}
      </DropdownMenu.RadioGroup>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}

{#snippet swatch(
  active: boolean,
  color: string | undefined,
  label: string,
  onclick: () => void
)}
  <button
    aria-label={label}
    aria-pressed={active}
    class={cn(
      "relative flex size-6 items-center justify-center rounded-full border transition-transform active:scale-96",
      active && "ring-ring ring-2 ring-offset-1 ring-offset-background"
    )}
    {onclick}
    style:background={color}
    title={label}
    type="button"
  >
    {#if !color}
      <Ban class="text-muted-foreground size-3.5" />
    {/if}
  </button>
{/snippet}

{#snippet colorMenu(highlight: string | undefined, text: string | undefined)}
  <Popover.Root>
    <Tooltip.Trigger tether={tooltip} payload="Text color">
      {#snippet child({ props })}
        <Popover.Trigger
          {...props}
          aria-label="Text color"
          class={cn(
            buttonVariants({
              class: "h-8 px-1.5",
              size: "sm",
              variant: "ghost",
            })
          )}
        >
          <svg
            aria-hidden="true"
            class="size-4"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="m6 16 6-12 6 12" />
            <path d="M8 12h8" />
            <path
              d="M4 20h16"
              stroke={highlight ?? text ?? "currentColor"}
              stroke-width="3"
            />
          </svg>
        </Popover.Trigger>
      {/snippet}
    </Tooltip.Trigger>
    <Popover.Content align="start" class="w-auto space-y-3 p-3">
      <div>
        <p class="text-muted-foreground mb-2 text-xs">Text</p>
        <div class="flex gap-1.5">
          {@render swatch(!text, undefined, "Default text color", () =>
            editor?.chain().focus().unsetColor().run()
          )}
          {#each TEXT_COLORS as { label, value } (value)}
            {@render swatch(text === value, value, label, () =>
              editor?.chain().focus().setColor(value).run()
            )}
          {/each}
        </div>
      </div>
      <div>
        <p class="text-muted-foreground mb-2 text-xs">Highlight</p>
        <div class="flex gap-1.5">
          {@render swatch(!highlight, undefined, "No highlight", () =>
            editor?.chain().focus().unsetHighlight().run()
          )}
          {#each HIGHLIGHTS as { label, value } (value)}
            {@render swatch(highlight === value, value, label, () =>
              editor?.chain().focus().setHighlight({ color: value }).run()
            )}
          {/each}
        </div>
      </div>
    </Popover.Content>
  </Popover.Root>
{/snippet}

{#snippet insertMenu()}
  <DropdownMenu.Root>
    <Tooltip.Trigger tether={tooltip} payload="Insert">
      {#snippet child({ props })}
        <DropdownMenu.Trigger
          {...props}
          class={cn(
            buttonVariants({
              class: "h-8 gap-1 px-2 text-[13px]",
              size: "sm",
              variant: "ghost",
            })
          )}
        >
          <Plus class="size-4" />
          Insert
          <ChevronDown class="text-muted-foreground size-3.5" />
        </DropdownMenu.Trigger>
      {/snippet}
    </Tooltip.Trigger>
    <DropdownMenu.Content align="end" class="min-w-36 p-1">
      {#each insertItems as { Icon, label, onSelect } (label)}
        <DropdownMenu.Item
          class="rounded-md py-1 text-[13px] [&_svg]:size-3.5!"
          {onSelect}
        >
          <Icon />
          {label}
        </DropdownMenu.Item>
      {/each}
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}

{#snippet listControls()}
  <RichTextEditor.ControlsGroup>
    <RichTextEditor.BulletList />
    <RichTextEditor.OrderedList />
    <RichTextEditor.Control
      active={state?.taskList}
      aria-label="Task list"
      title="Task list"
      onclick={() => editor?.chain().focus().toggleTaskList().run()}
    >
      <ListTodo class="size-4" />
    </RichTextEditor.Control>
    <RichTextEditor.Control
      aria-label="Outdent"
      disabled={!state?.canOutdent}
      title="Outdent"
      onclick={() => listCommand("liftListItem")}
    >
      <IndentDecrease class="size-4" />
    </RichTextEditor.Control>
    <RichTextEditor.Control
      aria-label="Indent"
      disabled={!state?.canIndent}
      title="Indent"
      onclick={() => listCommand("sinkListItem")}
    >
      <IndentIncrease class="size-4" />
    </RichTextEditor.Control>
    {@render alignMenu(state?.align ?? "left")}
  </RichTextEditor.ControlsGroup>
{/snippet}

<div class={cn("sticky top-0 z-10 sm:px-3 sm:pt-3 sm:pb-1", CANVAS)}>
  <div
    class="mx-auto w-full max-w-full overflow-x-auto border-b sm:w-fit sm:rounded-xl sm:border sm:shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    style:background={SCROLL_SHADOWS.background}
  >
    <RichTextEditor.Toolbar
      class="sm:w-max flex-nowrap! justify-start! border-0! bg-transparent! px-1! py-1! [&>*]:shrink-0 [&_.rte-controls-group>button:not([data-state=on]):not([aria-pressed=true])]:text-foreground!"
    >
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.Undo />
        <RichTextEditor.Redo />
      </RichTextEditor.ControlsGroup>
      <RichTextEditor.ControlsGroup>
        {@render textStyleMenu(state?.heading ?? "0")}
        {@render fontMenu(state?.font ?? "")}
      </RichTextEditor.ControlsGroup>
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.Bold />
        <RichTextEditor.Italic />
        <RichTextEditor.Underline />
        <RichTextEditor.Strikethrough />
        <RichTextEditor.Code />
        {@render colorMenu(state?.highlight, state?.color)}
        <RichTextEditor.Link />
        <RichTextEditor.Superscript />
        <RichTextEditor.Subscript />
        <RichTextEditor.ClearFormatting />
      </RichTextEditor.ControlsGroup>
      <span aria-hidden="true" class="bg-border mx-1 h-4 w-px"></span>
      {@render listControls()}
      <RichTextEditor.ControlsGroup>
        {@render insertMenu()}
      </RichTextEditor.ControlsGroup>
    </RichTextEditor.Toolbar>
  </div>
  <div
    aria-hidden="true"
    class="from-background via-background/80 pointer-events-none absolute inset-x-0 top-full h-6 bg-linear-to-b to-transparent blur-xs sm:hidden"
  ></div>
</div>
