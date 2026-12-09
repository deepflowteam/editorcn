<!--
  @component
  The open AI menu, port of the React `AiMenuPanel` (with its `AiList` and
  `PromptBar`). Rendered by `AiMenu` while the AI state is open; mounted
  fresh on every open, so its prompt and active item start empty.

  Portalled to `document.body`. Placed under (or above) the selection or the
  reply preview every animation frame; on touch devices it opens as a sheet
  docked above the block editor's bottom bar (`[data-editor-dock]`) or the
  bottom of the visual viewport.
-->
<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  import type { IconComponent } from "../core/icon";
  import { aiPluginKey } from "./index";
  import type { AiMode, AiPreset, AiState } from "./types";

  export interface AiMenuPanelProps {
    ai: AiState;
    editor: Editor;
    icons: Partial<Record<string, IconComponent>>;
    presets: AiPreset[];
  }

  interface MenuItem {
    group?: string;
    hint?: string;
    icon: IconComponent;
    id: string;
    label: string;
    run: () => void;
  }

  interface MenuGroup {
    items: [MenuItem, number][];
    name?: string;
  }

  const GAP = 8;
  const MAX_WIDTH = 576;
  const MIN_LIST = 120;
  const DOCK_GAP = 4;
  const TOUCH_QUERY = "(hover: none) and (pointer: coarse)";

  const isMac = () =>
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/.test(navigator.platform);

  const acceptHint = () => (isMac() ? "⌘↵" : "Ctrl ↵");

  const readState = (editor: Editor): AiState | undefined =>
    aiPluginKey.getState(editor.state);

  const anchorRect = (editor: Editor, ai: AiState) => {
    const { view } = editor;
    if (ai.status !== "idle") {
      const preview = view.dom.querySelector(".ext-ai-preview");
      return preview ? preview.getBoundingClientRect() : null;
    }
    try {
      const { size } = view.state.doc.content;
      const start = view.coordsAtPos(Math.min(ai.from, size));
      const end = view.coordsAtPos(Math.min(ai.to, size));
      return { bottom: end.bottom, top: start.top };
    } catch {
      return null;
    }
  };

  const findDock = (editor: Editor) => {
    let node = editor.view.dom.parentElement;
    while (node) {
      const dock = node.querySelector<HTMLElement>(
        ":scope > [data-editor-dock]"
      );
      if (dock) {
        const rect = dock.getBoundingClientRect();
        return rect.height > 0 ? rect : null;
      }
      node = node.parentElement;
    }
    return null;
  };

  const placeSheet = (editor: Editor, element: HTMLElement) => {
    const viewport = window.visualViewport;
    const viewTop = viewport?.offsetTop ?? 0;
    const viewHeight = viewport?.height ?? window.innerHeight;
    const dock = findDock(editor);
    const left = dock ? dock.left : (viewport?.offsetLeft ?? 0);
    const width = dock ? dock.width : (viewport?.width ?? window.innerWidth);
    const bottom = dock ? dock.top - DOCK_GAP : viewTop + viewHeight - GAP;
    const bar = element.querySelector<HTMLElement>(".ext-ai-bar");
    const room = bottom - viewTop - GAP * 2 - (bar?.offsetHeight ?? 0);
    element.style.setProperty(
      "--ext-ai-list-max",
      `${Math.max(MIN_LIST, Math.min(viewHeight * 0.5, room))}px`
    );
    element.dataset.side = "top";
    element.style.width = `${width - GAP * 2}px`;
    element.style.left = `${left + GAP}px`;
    element.style.top = `${bottom - element.offsetHeight}px`;
    element.style.visibility = "visible";
  };

  const placeMenu = (editor: Editor, element: HTMLElement) => {
    const ai = readState(editor);
    const rect = ai && anchorRect(editor, ai);
    if (!(ai && rect)) {
      return;
    }
    const box = editor.view.dom.getBoundingClientRect();
    const style = getComputedStyle(editor.view.dom);
    const inset = Number.parseFloat(style.paddingLeft) || 0;
    const textLeft = box.left + inset;
    const textWidth =
      box.width - inset - (Number.parseFloat(style.paddingRight) || 0);
    const width = Math.min(textWidth, MAX_WIDTH, window.innerWidth - GAP * 2);
    const bar = element.querySelector<HTMLElement>(".ext-ai-bar");
    const barHeight = bar?.offsetHeight ?? 0;
    const listHeight = element.offsetHeight - barHeight;
    const bottom = window.innerHeight - GAP;
    let barTop = rect.bottom + GAP;
    let reverse = false;
    if (barTop + barHeight + MIN_LIST > bottom) {
      const above = rect.top - GAP - element.offsetHeight;
      if (ai.status === "idle" && above > GAP) {
        barTop = above;
      } else {
        reverse = true;
        barTop = Math.min(barTop, bottom - barHeight);
      }
    }
    const room = reverse ? barTop - GAP * 2 : bottom - barTop - barHeight - GAP;
    element.style.setProperty(
      "--ext-ai-list-max",
      `${Math.max(MIN_LIST, room)}px`
    );
    element.dataset.side = reverse ? "top" : "bottom";
    const top = reverse ? barTop - listHeight : barTop;
    const left = Math.max(
      GAP,
      Math.min(textLeft, window.innerWidth - width - GAP)
    );
    element.style.width = `${width}px`;
    element.style.left = `${left}px`;
    element.style.top = `${top}px`;
    element.style.visibility = "visible";
  };
</script>

<script lang="ts">
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import Check from "@lucide/svelte/icons/check";
  import LoaderCircle from "@lucide/svelte/icons/loader-circle";
  import MessageSquareText from "@lucide/svelte/icons/message-square-text";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import Square from "@lucide/svelte/icons/square";
  import X from "@lucide/svelte/icons/x";
  import { untrack } from "svelte";
  import { MediaQuery } from "svelte/reactivity";

  import { useToolbar } from "../core/context";
  import Button from "../ui/button.svelte";
  import DropdownMenuContent from "../ui/dropdown-content.svelte";
  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import { portal } from "../ui/use-floating.svelte";
  import { cn } from "../ui/utils";

  let { ai, editor, icons, presets }: AiMenuPanelProps = $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const touch = new MediaQuery(TOUCH_QUERY, false);
  const sheet = $derived(touch.current);

  let ref = $state<HTMLDivElement | null>(null);
  let inputRef = $state<HTMLInputElement | null>(null);
  let listRef = $state<HTMLDivElement | null>(null);
  let activeItem = $state<HTMLElement | null>(null);
  let query = $state("");

  const status = $derived(ai.status);
  // Both reset whenever the status changes, like the React panel.
  let prompting = $derived.by(() => {
    void status;
    return false;
  });
  let active = $derived.by(() => {
    void status;
    return -1;
  });

  const streaming = $derived(status === "streaming");
  const shortcuts = $derived(
    editor.extensionManager.extensions.find((ext) => ext.name === "ai")
      ?.options.shortcuts !== false
  );
  const showHints = $derived(shortcuts && !sheet);
  const trimmed = $derived(query.trim());

  const submit = (options: {
    prompt: string;
    mode?: AiMode;
    task?: string;
  }) => {
    editor.commands.aiSubmit(options);
    query = "";
    active = -1;
    prompting = false;
  };

  const close = () => {
    if (!editor.commands.aiDiscard()) {
      editor.commands.aiClose();
    }
    editor.commands.focus();
  };

  const accept = () => {
    editor.chain().focus().aiAccept().run();
  };

  const openPrompt = (text = "") => {
    query = text;
    active = -1;
    prompting = true;
  };

  const items: MenuItem[] = $derived.by(() => {
    if (prompting) {
      return [];
    }
    if (status === "idle") {
      const hasSelection = ai.from < ai.to;
      return [
        {
          icon: MessageSquareText,
          id: "custom",
          label: labels.aiCustom,
          run: () => openPrompt(),
        },
        ...presets
          .filter((preset) => hasSelection || preset.mode !== "replace")
          .map((preset) => ({
            group: preset.group,
            icon: icons[preset.id] ?? Sparkles,
            id: preset.id,
            label: preset.label,
            run: () =>
              submit({
                mode: preset.mode,
                prompt: preset.prompt,
                task: preset.id,
              }),
          })),
      ];
    }
    if (status === "done") {
      return [
        {
          hint: showHints ? acceptHint() : undefined,
          icon: Check,
          id: "accept",
          label: labels.aiAccept,
          run: accept,
        },
        {
          hint: showHints ? "Esc" : undefined,
          icon: X,
          id: "discard",
          label: labels.aiDiscard,
          run: close,
        },
        {
          icon: RotateCcw,
          id: "retry",
          label: labels.aiRetry,
          run: () => editor.commands.aiRetry(),
        },
        {
          icon: MessageSquareText,
          id: "custom",
          label: labels.aiCustom,
          run: () => openPrompt(),
        },
      ];
    }
    if (status === "error") {
      return [
        {
          icon: RotateCcw,
          id: "retry",
          label: labels.aiRetry,
          run: () => editor.commands.aiRetry(),
        },
        {
          hint: showHints ? "Esc" : undefined,
          icon: X,
          id: "discard",
          label: labels.aiDiscard,
          run: close,
        },
      ];
    }
    return [];
  });

  const selected = $derived.by(() => {
    const index = active < items.length ? active : -1;
    if (index !== -1) {
      return index;
    }
    return prompting && trimmed ? -1 : 0;
  });
  // The pill rests on the selected item (React passes it by ref).
  $effect(() => {
    void items;
    const index = selected;
    const list = listRef;
    activeItem =
      (index === -1
        ? null
        : list?.querySelectorAll<HTMLElement>("[data-dropdown-item]")[
            index
          ]) ?? null;
  });

  const canPrompt = $derived(status === "idle" || status === "done");
  const showBar = $derived(streaming || (prompting && canPrompt));

  const groups = $derived.by(() => {
    const result: MenuGroup[] = [];
    for (const [index, item] of items.entries()) {
      const last = result.at(-1);
      if (last && last.name === item.group) {
        last.items.push([item, index]);
      } else {
        result.push({ items: [[item, index]], name: item.group });
      }
    }
    return result;
  });

  const placeholder = $derived(
    {
      done: labels.aiFollowUp,
      error: labels.aiPlaceholder,
      idle: labels.aiPlaceholder,
      streaming: labels.aiWriting,
    }[status]
  );

  // Placement runs every animation frame, like the React `usePlacement`.
  $effect(() => {
    const element = ref;
    const asSheet = sheet;
    if (!element) {
      return;
    }
    let frame = 0;
    const place = () => {
      if (!editor.isDestroyed) {
        if (asSheet) {
          placeSheet(editor, element);
        } else {
          placeMenu(editor, element);
        }
      }
      frame = requestAnimationFrame(place);
    };
    untrack(place);
    return () => cancelAnimationFrame(frame);
  });

  // Focus the prompt while it shows, else the menu, so keys reach it.
  $effect(() => {
    void status;
    const target = showBar && !streaming ? inputRef : ref;
    if (target && !target.contains(document.activeElement)) {
      target.focus({ preventScroll: true });
    }
  });

  // On a sheet, keep the preview visible above the menu.
  $effect(() => {
    if (!sheet || status === "idle") {
      return;
    }
    void ai.text;
    const menu = ref;
    const frame = requestAnimationFrame(() => {
      const preview =
        editor.view.dom.querySelector<HTMLElement>(".ext-ai-preview");
      if (!(preview && menu)) {
        return;
      }
      const covered = window.innerHeight - menu.getBoundingClientRect().top;
      preview.style.scrollMarginBottom = `${covered + GAP}px`;
      preview.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  });

  // A pointerdown outside closes the menu before anything was sent.
  $effect(() => {
    if (status !== "idle") {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (!ref?.contains(event.target as Node)) {
        editor.commands.aiClose();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
    };
  });

  const handleEscape = (event: KeyboardEvent) => {
    if (prompting && canPrompt) {
      event.preventDefault();
      prompting = false;
      query = "";
      active = -1;
    } else if (shortcuts || status === "idle") {
      event.preventDefault();
      close();
    }
  };

  const handleEnter = (event: KeyboardEvent) => {
    event.preventDefault();
    if (event.metaKey || event.ctrlKey) {
      if (shortcuts && status === "done") {
        accept();
      }
    } else if (!streaming && selected === -1) {
      submit({ prompt: trimmed });
    } else if (!streaming) {
      items[selected]?.run();
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const count = items.length;
    const typing =
      event.key.length === 1 &&
      !(event.metaKey || event.ctrlKey || event.altKey);
    if (typing && !prompting && canPrompt) {
      event.preventDefault();
      openPrompt(event.key.trim());
    } else if (event.key === "Escape") {
      handleEscape(event);
    } else if (event.key === "Enter") {
      handleEnter(event);
    } else if (event.key === "ArrowDown" && count > 0) {
      event.preventDefault();
      active = (selected + 1) % count;
    } else if (event.key === "ArrowUp" && count > 0) {
      event.preventDefault();
      active = (selected - 1 + count) % count;
    }
  };

  const keepFocus = (event: MouseEvent) => {
    event.preventDefault();
  };
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions (same key handler as the React menu) -->
<div
  bind:this={ref}
  {@attach portal}
  data-ext-floating
  role="dialog"
  aria-label={labels.aiAsk}
  class="ext-ai-menu fixed top-0 left-0 z-60 flex flex-col items-start gap-1.5 text-popover-foreground outline-none data-[side=top]:flex-col-reverse"
  onkeydown={handleKeyDown}
  style="visibility: hidden"
  tabindex="-1"
>
  {#if showBar}
    <div
      class={cn(
        "ext-dropdown-content ec-ext-dropdown-content",
        sheet ? "pl-2" : "pl-3",
        "ext-ai-bar flex h-9 w-full py-0 pr-1 animate-ext-pop-in items-center gap-2 motion-reduce:animate-none [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground"
      )}
    >
      {#if streaming}
        <LoaderCircle class="animate-spin motion-reduce:animate-none" />
      {:else}
        <Sparkles />
      {/if}
      <input
        bind:this={inputRef}
        aria-label={labels.aiAsk}
        class="ext-ai-input h-full min-w-0 flex-1 border-none bg-transparent text-[0.8125rem] text-foreground outline-none placeholder:text-muted-foreground read-only:cursor-default"
        oninput={(event) => {
          query = event.currentTarget.value;
          active = -1;
        }}
        {placeholder}
        readonly={streaming}
        value={streaming ? "" : query}
      />
      {#if streaming}
        <Button
          class="h-7 text-muted-foreground"
          onclick={() => editor.commands.aiStop()}
          onmousedown={keepFocus}
        >
          <Square class="size-3! fill-current" />
          {labels.aiStop}
        </Button>
      {:else}
        <Button
          class="h-7 w-7 bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
          disabled={!trimmed}
          onclick={() => submit({ prompt: trimmed })}
          onmousedown={keepFocus}
          size="icon-sm"
          tooltip={labels.aiSend}
        >
          <ArrowUp />
        </Button>
      {/if}
    </div>
  {/if}
  {#if items.length > 0}
    <DropdownMenuContent
      bind:ref={listRef}
      {activeItem}
      class={cn(
        sheet ? "w-full origin-bottom-left" : "w-60 max-w-full",
        "ext-ai-list max-h-[min(18rem,var(--ext-ai-list-max))] overflow-y-auto [scrollbar-width:thin]"
      )}
    >
      {#each groups as group, groupIndex (groupIndex)}
        <div role="group">
          {#if group.name}
            <div class="px-2 pt-1.5 pb-1 text-xs text-muted-foreground">
              {group.name}
            </div>
          {/if}
          {#each group.items as [item, index] (index)}
            {@const Icon = item.icon}
            <DropdownMenuItem
              class="ext-ai-item [&>svg]:text-muted-foreground"
              onclick={item.run}
              onmousedown={keepFocus}
              onpointermove={() => {
                active = index;
              }}
            >
              <Icon />
              <span class="flex-1 truncate">{item.label}</span>
              {#if item.hint}
                <kbd class="font-sans text-xs text-muted-foreground"
                  >{item.hint}</kbd
                >
              {/if}
            </DropdownMenuItem>
          {/each}
        </div>
      {/each}
    </DropdownMenuContent>
  {/if}
</div>
