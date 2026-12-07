<!--
  @component
  The `:shortcode:` suggestion list, port of the React `EmojiList`. Mounted
  by `renderEmojiList` (see `suggestion.svelte.ts`), which passes the latest
  suggestion props and forwards editor key presses to `onKeyDown`.
-->
<script lang="ts" module>
  import type {
    SuggestionKeyDownProps,
    SuggestionProps,
  } from "@tiptap/suggestion";

  import type { EmojiEntry } from "./utils";

  export interface EmojiListProps {
    suggestion: SuggestionProps<EmojiEntry, EmojiEntry>;
  }

  export interface EmojiListExports {
    onKeyDown: (props: SuggestionKeyDownProps) => boolean;
  }

  const capitalize = (text: string) =>
    text.charAt(0).toUpperCase() + text.slice(1);
</script>

<script lang="ts">
  import DropdownMenuContent from "../ui/dropdown-content.svelte";
  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import { loadTone, matchingShortcode, withTone } from "./utils";

  let { suggestion }: EmojiListProps = $props();

  const listId = $props.id();
  const tone = loadTone();
  const items = $derived(suggestion.items);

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
    if (items.length === 0) {
      return;
    }
    dom.setAttribute("aria-controls", listId);
    dom.setAttribute("aria-activedescendant", `${listId}-${selected}`);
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

{#if items.length > 0}
  <DropdownMenuContent
    bind:ref={listRef}
    {activeItem}
    aria-label="Emoji"
    class="ext-emoji-list z-60 ec-ext-emoji-list overflow-y-auto"
    id={listId}
    role="listbox"
  >
    {#each items as item, index (item.emoji)}
      {@const shortcode = matchingShortcode(item, suggestion.query)}
      <DropdownMenuItem
        aria-selected={index === selected}
        class="ec-ext-emoji-item"
        id={`${listId}-${index}`}
        onclick={() => select(index)}
        onmousedown={(event) => event.preventDefault()}
        onmouseenter={() => (selected = index)}
        role="option"
      >
        <span
          aria-hidden="true"
          class="ext-emoji-glyph flex ec-ext-emoji-glyph shrink-0 items-center justify-center"
        >
          {withTone(item, tone)}
        </span>
        <span class="ext-emoji-name ec-ext-emoji-name flex-1 truncate">
          {capitalize(item.name)}
        </span>
        {#if shortcode}
          <span
            class="ext-emoji-shortcode ec-ext-emoji-shortcode shrink-0 truncate"
          >
            :{shortcode}:
          </span>
        {/if}
      </DropdownMenuItem>
    {/each}
  </DropdownMenuContent>
{/if}
