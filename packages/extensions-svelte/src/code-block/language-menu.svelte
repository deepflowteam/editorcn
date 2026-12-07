<!--
  @component
  The code block's searchable language list, port of the React view's
  `LanguageMenu`. Arrow keys move the selection, Enter picks it, and
  ArrowLeft on an empty search calls `onBack` (the actions submenu).
-->
<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import { untrack } from "svelte";

  import { useToolbar } from "../core/context";
  import DropdownMenuContent from "../ui/dropdown-content.svelte";
  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import { CODE_BLOCK_LANGUAGES } from "./languages";
  import SearchInput from "./search-input.svelte";
  import { useSearchList } from "./search-list.svelte";

  let {
    value,
    onSelect,
    onBack,
    autoFocus = true,
  }: {
    value: string;
    onSelect: (value: string) => void;
    onBack?: () => void;
    autoFocus?: boolean;
  } = $props();

  const list = useSearchList(
    () => CODE_BLOCK_LANGUAGES,
    (lang) => lang.label,
    // The initial selection only, like React's `useState` initialiser.
    untrack(() =>
      Math.max(
        0,
        CODE_BLOCK_LANGUAGES.findIndex((lang) => lang.value === value)
      )
    )
  );
  const toolbar = useToolbar();
  let inputRef = $state<HTMLInputElement | null>(null);
  const listId = $props.id();

  $effect(() => {
    if (autoFocus) {
      inputRef?.focus();
    }
  });

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      list.move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = list.items[list.selected];
      if (item) {
        onSelect(item.value);
      }
    } else if (event.key === "ArrowLeft" && onBack && list.query === "") {
      event.preventDefault();
      onBack();
    }
  };
</script>

<div
  class="ext-code-block-languages ec-ext-code-block-languages overflow-hidden"
>
  <SearchInput
    bind:ref={inputRef}
    placeholder={`${toolbar.labels.searchLanguages}...`}
    aria-label={toolbar.labels.searchLanguages}
    role="combobox"
    aria-controls={listId}
    aria-expanded="true"
    aria-activedescendant={list.items.length > 0
      ? `${listId}-${list.selected}`
      : undefined}
    value={list.query}
    oninput={(event) => list.setSearch(event.currentTarget.value)}
    onkeydown={onKeyDown}
  />
  <div class="ext-code-block-menu-label ec-ext-code-block-menu-label">
    {toolbar.labels.languages}
  </div>
  <DropdownMenuContent
    bind:ref={() => list.listRef, (element) => (list.listRef = element)}
    id={listId}
    role="listbox"
    class="ext-code-block-language-list ec-ext-code-block-language-list overflow-y-auto [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-track]:hidden"
    activeItem={list.activeItem}
  >
    {#if list.items.length === 0}
      <div class="ext-code-block-menu-label ec-ext-code-block-menu-label">
        {toolbar.labels.noResults}
      </div>
    {/if}
    {#each list.items as lang, index (lang.value)}
      <DropdownMenuItem
        id={`${listId}-${index}`}
        role="option"
        aria-selected={lang.value === value}
        onmouseenter={() => list.setSelected(index)}
        onclick={() => onSelect(lang.value)}
      >
        <span>{lang.label}</span>
        {#if lang.value === value}
          <Check class="ext-code-block-trailing ec-ext-code-block-trailing" />
        {/if}
      </DropdownMenuItem>
    {/each}
  </DropdownMenuContent>
</div>
