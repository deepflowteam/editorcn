<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  type SwatchType = "text" | "highlight";

  interface RecentColor {
    type: SwatchType;
    color: string;
    label: string;
  }

  const RECENT_KEY = "editorcn-block-editor-recent-colors";
  const RECENT_LIMIT = 10;

  const storage = {
    get(): RecentColor[] {
      if (typeof window === "undefined") {
        return [];
      }
      try {
        const raw = window.localStorage.getItem(RECENT_KEY);
        if (!raw) {
          return [];
        }
        const parsed = JSON.parse(raw) as RecentColor[];
        return Array.isArray(parsed) ? parsed.slice(0, RECENT_LIMIT) : [];
      } catch {
        return [];
      }
    },
    set(recent: RecentColor[]): void {
      try {
        window.localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
      } catch {
        // Silently fail if localStorage is disabled or full
      }
    },
  };

  const TEXT_COLORS = [
    { color: "#0f172a", label: "Foreground" },
    { color: "#ef4444", label: "Red" },
    { color: "#f97316", label: "Orange" },
    { color: "#f59e0b", label: "Amber" },
    { color: "#22c55e", label: "Green" },
    { color: "#0ea5e9", label: "Sky" },
    { color: "#3b82f6", label: "Blue" },
    { color: "#6366f1", label: "Indigo" },
    { color: "#a855f7", label: "Purple" },
    { color: "#ec4899", label: "Pink" },
  ] as const;

  const HIGHLIGHT_COLORS = [
    { color: "#fef08a", label: "Yellow" },
    { color: "#fed7aa", label: "Orange" },
    { color: "#fecaca", label: "Red" },
    { color: "#fbcfe8", label: "Pink" },
    { color: "#e9d5ff", label: "Purple" },
    { color: "#ddd6fe", label: "Violet" },
    { color: "#bfdbfe", label: "Blue" },
    { color: "#a5f3fc", label: "Cyan" },
    { color: "#99f6e4", label: "Teal" },
    { color: "#bbf7d0", label: "Green" },
  ] as const;
</script>

<script lang="ts">
  import { chainFocus } from "../core/commands";
  import { useEditorState } from "../core/editor.svelte";
  import { Button, ColorSwatch, Dropdown, DropdownSeparator, Overlay } from "../ui";
  import ColorGroup from "./color-group.svelte";

  let { editor }: { editor: Editor } = $props();

  let open = $state(false);
  let recent = $state<RecentColor[]>(storage.get());

  const colors = useEditorState(
    () => editor,
    (ed) => ({
      highlightColor: ed?.isActive("highlight")
        ? (ed.getAttributes("highlight").color as string | undefined)
        : undefined,
      textColor: ed?.isActive("textStyle")
        ? (ed.getAttributes("textStyle").color as string | undefined)
        : undefined,
    })
  );
  const highlightColor = $derived(colors.current.highlightColor);
  const textColor = $derived(colors.current.textColor);

  const hasColor = $derived(
    editor.extensionManager.extensions.some((ext) => ext.name === "color")
  );
  const hasHighlight = $derived(
    editor.extensionManager.extensions.some((ext) => ext.name === "highlight")
  );

  const rememberColor = (type: SwatchType, color: string, label: string): void => {
    const next = [
      { color, label, type },
      ...recent.filter((item) => !(item.type === type && item.color === color)),
    ].slice(0, RECENT_LIMIT);
    storage.set(next);
    recent = next;
  };

  const selectColor = (type: SwatchType, color: string, label: string): void => {
    rememberColor(type, color, label);

    if (type === "text") {
      if (textColor === color) {
        chainFocus(editor).unsetColor().run();
      } else {
        chainFocus(editor).setColor(color).run();
      }
    } else if (highlightColor === color) {
      chainFocus(editor).unsetHighlight().run();
    } else {
      chainFocus(editor).setHighlight({ color }).run();
    }
  };
</script>

{#if hasColor || hasHighlight}
  <div style="position: relative;">
    <Button
      active={Boolean(textColor || highlightColor)}
      onmousedown={(e) => e.preventDefault()}
      onclick={() => (open = !open)}
      title="Text color"
    >
      <span
        class="block-editor-color-icon flex size-4 [&_svg]:size-full items-center justify-center"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M4 20h16" />
          <path d="m6 16 6-12 6 12" />
          <path d="M8 12h8" />
        </svg>
      </span>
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
      <Dropdown
        class="block-editor-bubble-dropdown--color min-w-auto p-2 [&_.block-editor-bubble-dropdown-divider]:mx-0 [&_.block-editor-bubble-dropdown-divider]:mt-2 [&_.block-editor-bubble-dropdown-divider]:mb-1.5"
      >
        {#if recent.length > 0}
          <ColorGroup
            title="Recently Used"
            class="block-editor-color-recent flex flex-wrap justify-center gap-1.5"
          >
            {#each recent as item (`${item.type}-${item.color}`)}
              <ColorSwatch
                variant={item.type}
                color={item.color}
                label={item.label}
                active={item.type === "text"
                  ? textColor === item.color
                  : highlightColor === item.color}
                onSelect={() => selectColor(item.type, item.color, item.label)}
              />
            {/each}
          </ColorGroup>
        {/if}

        {#if hasColor}
          {#if recent.length > 0}
            <DropdownSeparator />
          {/if}
          <ColorGroup
            title="Text Color"
            class="block-editor-color-grid grid grid-cols-[repeat(5,1.5rem)] gap-1.5 justify-center"
          >
            {#each TEXT_COLORS as item (item.color)}
              <ColorSwatch
                variant="text"
                color={item.color}
                label={item.label}
                active={textColor === item.color}
                onSelect={() => selectColor("text", item.color, item.label)}
              />
            {/each}
          </ColorGroup>
        {/if}

        {#if hasHighlight}
          {#if recent.length > 0 || hasColor}
            <DropdownSeparator />
          {/if}
          <ColorGroup
            title="Highlight Color"
            class="block-editor-color-grid grid grid-cols-[repeat(5,1.5rem)] gap-1.5 justify-center"
          >
            {#each HIGHLIGHT_COLORS as item (item.color)}
              <ColorSwatch
                variant="highlight"
                color={item.color}
                label={item.label}
                active={highlightColor === item.color}
                onSelect={() => selectColor("highlight", item.color, item.label)}
              />
            {/each}
          </ColorGroup>
        {/if}
      </Dropdown>
    {/if}
  </div>
{/if}
