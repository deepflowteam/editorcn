<script lang="ts" module>
  import type {
    SuggestionKeyDownProps,
    SuggestionProps,
  } from "@tiptap/suggestion";

  import type { BlockEditorIcons } from "../../icons/icon-types";
  import type { SlashCommandSuggestionItem } from "./slash-command";

  export interface SuggestionListProps {
    suggestion: SuggestionProps<SlashCommandSuggestionItem, unknown>;
  }

  export interface SuggestionListExports {
    onKeyDown: (props: SuggestionKeyDownProps) => boolean;
  }

  const ICON_KEYS_BY_ID: Record<
    string,
    Extract<keyof BlockEditorIcons, `slash${string}`>
  > = {
    blockquote: "slashBlockquoteIcon",
    bulletList: "slashBulletListIcon",
    callout: "slashCalloutIcon",
    codeBlock: "slashCodeBlockIcon",
    divider: "slashDividerIcon",
    exportMarkdown: "slashExportMarkdownIcon",
    image: "slashImageIcon",
    importMarkdown: "slashImportMarkdownIcon",
    orderedList: "slashOrderedListIcon",
    table: "slashTableIcon",
    taskList: "slashTaskListIcon",
    text: "slashTextIcon",
    toggle: "slashToggleIcon",
  };

  const getItemIcon = (
    item: SlashCommandSuggestionItem,
    icons: BlockEditorIcons
  ) => {
    if (item.icon) {
      return item.icon;
    }
    const key = ICON_KEYS_BY_ID[item.id];
    return key ? icons[key] : icons.fallbackIcon;
  };

  const GROUP_BY_ID: Record<string, string> = {
    blockquote: "Basic blocks",
    bulletList: "Basic blocks",
    callout: "Basic blocks",
    codeBlock: "Basic blocks",
    divider: "Basic blocks",
    emoji: "Insert",
    exportMarkdown: "Markdown",
    h1: "Basic blocks",
    h2: "Basic blocks",
    h3: "Basic blocks",
    image: "Insert",
    importMarkdown: "Markdown",
    mermaid: "Insert",
    orderedList: "Basic blocks",
    table: "Insert",
    taskList: "Basic blocks",
    text: "Basic blocks",
    toggle: "Basic blocks",
  };

  const getItemGroup = (item: SlashCommandSuggestionItem) =>
    item.group ?? GROUP_BY_ID[item.id] ?? "More";

  interface SlashMenuGroup {
    label: string;
    items: { item: SlashCommandSuggestionItem; index: number }[];
  }

  const groupItems = (items: SlashCommandSuggestionItem[]) => {
    const labels = [...new Set(items.map(getItemGroup))];
    const ordered = labels.flatMap((label) =>
      items.filter((item) => getItemGroup(item) === label)
    );
    return labels.map(
      (label): SlashMenuGroup => ({
        items: ordered
          .map((item, index) => ({ index, item }))
          .filter(({ item }) => getItemGroup(item) === label),
        label,
      })
    );
  };
</script>

<script lang="ts">
  import { findBlockEditorContext } from "../../core/context";
  import { DEFAULT_ICONS } from "../../icons/icons";
  import {
    SlashMenu,
    SlashMenuItem,
    SlashMenuList,
    SlashMenuSearch,
    SlashMenuSearchInput,
  } from "../../ui";

  let { suggestion }: SuggestionListProps = $props();

  const context = findBlockEditorContext();
  const icons = $derived(context?.icons ?? DEFAULT_ICONS);
  const SearchIcon = $derived(icons.searchIcon);

  let selectedIndex = $state(0);
  let searchQuery = $state("");
  let scrollContainer = $state<HTMLDivElement | null>(null);

  const query = $derived(searchQuery.trim().toLowerCase());
  const groups = $derived(
    groupItems(
      suggestion.items.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          item.keywords.some((keyword) => keyword.includes(query))
      )
    )
  );
  const filteredItems = $derived(
    groups.flatMap((group) => group.items.map(({ item }) => item))
  );

  // Reset the selection when the items or the search query change.
  $effect.pre(() => {
    void filteredItems.length;
    void searchQuery;
    selectedIndex = 0;
  });

  const selectItem = (index: number) => {
    const item = filteredItems[index];
    if (!item) {
      return;
    }
    suggestion.command(item);
  };

  const upHandler = () => {
    selectedIndex =
      (selectedIndex + filteredItems.length - 1) % filteredItems.length;
  };

  const downHandler = () => {
    selectedIndex = (selectedIndex + 1) % filteredItems.length;
  };

  const enterHandler = () => {
    selectItem(selectedIndex);
  };

  // Keep the selected item visible in the scrollable area.
  $effect(() => {
    const selected = scrollContainer?.querySelector(
      `[data-index="${selectedIndex}"]`
    );
    selected?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  // Keyboard events that start in the Tiptap editor.
  export const onKeyDown = ({ event }: SuggestionKeyDownProps): boolean => {
    if (event.key === "ArrowUp") {
      upHandler();
      return true;
    }
    if (event.key === "ArrowDown") {
      downHandler();
      return true;
    }
    if (event.key === "Enter") {
      enterHandler();
      return true;
    }
    return false;
  };

  // If the user clicks into the search input, arrows and enter work there too.
  const onSearchKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      upHandler();
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      downHandler();
    }
    if (event.key === "Enter") {
      event.preventDefault();
      enterHandler();
    }
  };
</script>

<SlashMenu>
  <SlashMenuSearch>
    <SearchIcon />
    <SlashMenuSearchInput
      placeholder="Search blocks..."
      bind:value={searchQuery}
      onkeydown={onSearchKeyDown}
    />
  </SlashMenuSearch>

  <SlashMenuList bind:ref={scrollContainer}>
    {#if filteredItems.length > 0}
      {#each groups as group (group.label)}
        <div
          class="block-editor-slash-menu-group flex flex-col not-first:mt-1"
        >
          <div
            class="block-editor-slash-menu-group-label px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground"
          >
            {group.label}
          </div>
          {#each group.items as { item, index } (item.id)}
            {@const ItemIcon = getItemIcon(item, icons)}
            <SlashMenuItem
              data-index={index}
              selected={index === selectedIndex}
              onclick={() => selectItem(index)}
              onmouseenter={() => (selectedIndex = index)}
            >
              <span
                class="block-editor-slash-menu-item-icon flex size-4 text-muted-foreground [transition:color_150ms_ease-out] [&_svg]:size-full shrink-0 items-center justify-center"
              >
                <ItemIcon />
              </span>
              <span class="block-editor-slash-menu-item-label truncate">
                {item.title}
              </span>
            </SlashMenuItem>
          {/each}
        </div>
      {/each}
    {:else}
      <div
        class="block-editor-slash-menu-empty px-2 py-6 text-center text-sm text-muted-foreground"
      >
        No results for “{searchQuery}”
      </div>
    {/if}
  </SlashMenuList>
</SlashMenu>
