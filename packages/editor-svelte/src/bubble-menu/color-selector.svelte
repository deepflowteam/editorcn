<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  type SwatchType = "text" | "highlight";

  interface RecentColor {
    type: SwatchType;
    color: string;
    label: string;
  }

  const RECENT_KEY = "editorcn-editor-recent-colors";
  const RECENT_LIMIT = 10;

  const readRecentColors = (): RecentColor[] => {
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
  };

  const persistRecentColors = (recent: RecentColor[]): void => {
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    } catch {
      /* ignored */
    }
  };

  const TEXT_COLORS = [
    { color: "#0f172a", label: "Foreground", labelKey: "colorForeground" },
    { color: "#ef4444", label: "Red", labelKey: "colorRed" },
    { color: "#f97316", label: "Orange", labelKey: "colorOrange" },
    { color: "#f59e0b", label: "Amber", labelKey: "colorAmber" },
    { color: "#22c55e", label: "Green", labelKey: "colorGreen" },
    { color: "#0ea5e9", label: "Sky", labelKey: "colorSky" },
    { color: "#3b82f6", label: "Blue", labelKey: "colorBlue" },
    { color: "#6366f1", label: "Indigo", labelKey: "colorIndigo" },
    { color: "#a855f7", label: "Purple", labelKey: "colorPurple" },
    { color: "#ec4899", label: "Pink", labelKey: "colorPink" },
  ] as const;

  const HIGHLIGHT_COLORS = [
    { color: "#fef08a", label: "Yellow", labelKey: "colorYellow" },
    { color: "#fed7aa", label: "Orange", labelKey: "colorOrange" },
    { color: "#fecaca", label: "Red", labelKey: "colorRed" },
    { color: "#fbcfe8", label: "Pink", labelKey: "colorPink" },
    { color: "#e9d5ff", label: "Purple", labelKey: "colorPurple" },
    { color: "#ddd6fe", label: "Violet", labelKey: "colorViolet" },
    { color: "#bfdbfe", label: "Blue", labelKey: "colorBlue" },
    { color: "#a5f3fc", label: "Cyan", labelKey: "colorCyan" },
    { color: "#99f6e4", label: "Teal", labelKey: "colorTeal" },
    { color: "#bbf7d0", label: "Green", labelKey: "colorGreen" },
  ] as const;

  interface ColorChain {
    run(): boolean;
    setColor(color: string): ColorChain;
    setHighlight(attributes: { color: string }): ColorChain;
    unsetColor(): ColorChain;
    unsetHighlight(): ColorChain;
  }
</script>

<script lang="ts">
  import { findRichTextEditorContext } from "../core/context";
  import { useEditorState } from "../core/editor.svelte";
  import { DEFAULT_LABELS } from "../core/labels";
  import {
    Button,
    ColorSwatch,
    Dropdown,
    DropdownSeparator,
    Icon,
    Overlay,
  } from "../ui";

  let { editor }: { editor: Editor } = $props();

  const context = findRichTextEditorContext();
  const labels = $derived(context?.labels ?? DEFAULT_LABELS);

  // Recent colours keep the label they were saved with; show the current
  // language's name when the colour is one of ours.
  const recentLabel = (item: RecentColor): string => {
    const known = (item.type === "text" ? TEXT_COLORS : HIGHLIGHT_COLORS).find(
      (entry) => entry.color === item.color
    );
    return known ? labels[known.labelKey] : item.label;
  };

  let open = $state(false);
  let recent = $state<RecentColor[]>(readRecentColors());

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

  const remember = (type: SwatchType, color: string, label: string): void => {
    const next = [
      { color, label, type },
      ...recent.filter((item) => !(item.type === type && item.color === color)),
    ].slice(0, RECENT_LIMIT);
    persistRecentColors(next);
    recent = next;
  };

  const selectText = (color: string, label: string): void => {
    remember("text", color, label);
    if (textColor === color) {
      (editor.chain().focus() as unknown as ColorChain).unsetColor().run();
    } else {
      (editor.chain().focus() as unknown as ColorChain).setColor(color).run();
    }
  };

  const selectHighlight = (color: string, label: string): void => {
    remember("highlight", color, label);
    if (highlightColor === color) {
      (editor.chain().focus() as unknown as ColorChain).unsetHighlight().run();
    } else {
      (editor.chain().focus() as unknown as ColorChain)
        .setHighlight({ color })
        .run();
    }
  };
</script>

{#if hasColor || hasHighlight}
  <div style="position: relative;">
    <Button
      active={Boolean(textColor || highlightColor)}
      onmousedown={(e) => e.preventDefault()}
      onclick={() => (open = !open)}
      title={labels.colorControlLabel}
    >
      <Icon>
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
          <path d="M4 20h16" />
          <path d="m6 16 6-12 6 12" />
          <path d="M8 12h8" />
        </svg>
      </Icon>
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
      <Dropdown variant="color">
        {#if recent.length > 0}
          <div class="rte-bubble-color-section flex flex-col ec-rte-bubble-color-section">
            <span class="rte-bubble-color-label ec-rte-bubble-color-label">{labels.colorRecentLabel}</span>
            <div
              class="rte-bubble-color-recent flex flex-wrap justify-center ec-rte-bubble-color-recent"
            >
              {#each recent as item (`${item.type}-${item.color}`)}
                <ColorSwatch
                  variant={item.type}
                  color={item.color}
                  label={recentLabel(item)}
                  active={item.type === "text"
                    ? textColor === item.color
                    : highlightColor === item.color}
                  onSelect={() =>
                    item.type === "text"
                      ? selectText(item.color, recentLabel(item))
                      : selectHighlight(item.color, recentLabel(item))}
                />
              {/each}
            </div>
          </div>
        {/if}
        {#if hasColor}
          {#if recent.length > 0}
            <DropdownSeparator />
          {/if}
          <div class="rte-bubble-color-section flex flex-col ec-rte-bubble-color-section">
            <span class="rte-bubble-color-label ec-rte-bubble-color-label">{labels.colorTextLabel}</span>
            <div class="rte-bubble-color-grid grid ec-rte-bubble-color-grid justify-center">
              {#each TEXT_COLORS as item (item.color)}
                <ColorSwatch
                  variant="text"
                  color={item.color}
                  label={labels[item.labelKey]}
                  active={textColor === item.color}
                  onSelect={() => selectText(item.color, labels[item.labelKey])}
                />
              {/each}
            </div>
          </div>
        {/if}
        {#if hasHighlight}
          {#if recent.length > 0 || hasColor}
            <DropdownSeparator />
          {/if}
          <div class="rte-bubble-color-section flex flex-col ec-rte-bubble-color-section">
            <span class="rte-bubble-color-label ec-rte-bubble-color-label">{labels.colorHighlightLabel}</span>
            <div class="rte-bubble-color-grid grid ec-rte-bubble-color-grid justify-center">
              {#each HIGHLIGHT_COLORS as item (item.color)}
                <ColorSwatch
                  variant="highlight"
                  color={item.color}
                  label={labels[item.labelKey]}
                  active={highlightColor === item.color}
                  onSelect={() => selectHighlight(item.color, labels[item.labelKey])}
                />
              {/each}
            </div>
          </div>
        {/if}
      </Dropdown>
    {/if}
  </div>
{/if}
