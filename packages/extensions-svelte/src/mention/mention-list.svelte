<!--
  @component
  The `@` suggestion list, port of the React `MentionList`: heading, loading
  and empty states, keyboard selection. Mounted by `renderMentionList` (see
  `suggestion.svelte.ts`), which passes the latest suggestion props and
  forwards editor key presses to `onKeyDown`.
-->
<script lang="ts" module>
  import type {
    SuggestionKeyDownProps,
    SuggestionProps,
  } from "@tiptap/suggestion";
  import type { Snippet } from "svelte";

  import type { MentionItem } from "./index";

  export interface MentionListOptions {
    heading?: string;
    renderItem?: Snippet<[MentionItem]>;
  }

  export interface MentionListProps extends MentionListOptions {
    suggestion: SuggestionProps<MentionItem, MentionItem>;
  }

  export interface MentionListExports {
    onKeyDown: (props: SuggestionKeyDownProps) => boolean;
  }
</script>

<script lang="ts">
  import DropdownMenuContent from "../ui/dropdown-content.svelte";
  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import DefaultItem from "./default-item.svelte";

  let { heading, renderItem, suggestion }: MentionListProps = $props();

  const listId = $props.id();
  const items = $derived(suggestion.items);
  const loading = $derived(suggestion.loading);

  // Back to the first item whenever the items change.
  let selected = $derived.by(() => {
    void items;
    return 0;
  });
  let activeItem = $state<HTMLElement | null>(null);
  let listRef = $state<HTMLDivElement | null>(null);

  $effect(() => {
    void items;
    const item =
      listRef?.querySelectorAll<HTMLElement>("[data-dropdown-item]")[
        selected
      ] ?? null;
    activeItem = item;
    item?.scrollIntoView({ block: "nearest" });
  });

  $effect(() => {
    const { dom } = suggestion.editor.view;
    dom.setAttribute("aria-controls", listId);
    if (items.length > 0) {
      dom.setAttribute("aria-activedescendant", `${listId}-${selected}`);
    }
    return () => {
      dom.removeAttribute("aria-activedescendant");
      dom.removeAttribute("aria-controls");
    };
  });

  const select = (index: number) => {
    const item = items[index];
    if (item) {
      suggestion.command(item);
    }
  };

  export const onKeyDown = ({ event }: SuggestionKeyDownProps): boolean => {
    if (items.length === 0) {
      return false;
    }
    if (event.key === "ArrowUp") {
      selected = (selected + items.length - 1) % items.length;
      return true;
    }
    if (event.key === "ArrowDown") {
      selected = (selected + 1) % items.length;
      return true;
    }
    const composing = event.isComposing || event.keyCode === 229;
    if ((event.key === "Enter" && !composing) || event.key === "Tab") {
      select(selected);
      return true;
    }
    return false;
  };
</script>

<DropdownMenuContent
  bind:ref={listRef}
  activeItem={items.length > 0 ? activeItem : null}
  aria-busy={loading}
  class="ext-mention-list z-60 ec-ext-mention-list overflow-y-auto"
  id={listId}
  role="listbox"
>
  {#if heading}
    <div class="ext-mention-heading ec-ext-mention-heading">
      {heading}
    </div>
  {/if}
  {#if items.length === 0}
    <div class="ext-mention-empty ec-ext-mention-empty">
      {loading ? "Searching…" : "No results"}
    </div>
  {:else}
    {#each items as item, index (item.id)}
      <DropdownMenuItem
        aria-selected={index === selected}
        id={`${listId}-${index}`}
        onclick={() => select(index)}
        onmousedown={(event) => event.preventDefault()}
        onmouseenter={() => (selected = index)}
        role="option"
      >
        {#if renderItem}
          {@render renderItem(item)}
        {:else}
          <DefaultItem {...item} />
        {/if}
      </DropdownMenuItem>
    {/each}
  {/if}
</DropdownMenuContent>
