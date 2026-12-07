<!--
  @component
  The code block's searchable "more" menu, port of the React view's
  `ActionsMenu`. The language action opens a `LanguageMenu` submenu beside
  it (on hover, Enter or ArrowRight).
-->
<script lang="ts" module>
  import type { Snippet } from "svelte";

  import type { IconComponent } from "../core/icon";

  export interface Action {
    icon: IconComponent;
    id: string;
    label: string;
    onSelect: () => void;
    submenu?: boolean;
    trailing?: Snippet;
  }
</script>

<script lang="ts">
  import { useToolbar } from "../core/context";
  import DropdownMenuContent from "../ui/dropdown-content.svelte";
  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import LanguageMenu from "./language-menu.svelte";
  import SearchInput from "./search-input.svelte";
  import { useSearchList } from "./search-list.svelte";

  let {
    actions,
    language,
    onLanguage,
  }: {
    actions: Action[];
    language: string;
    onLanguage: (value: string) => void;
  } = $props();

  const list = useSearchList(
    () => actions,
    (action) => action.label
  );
  const toolbar = useToolbar();
  let submenu = $state<"focus" | "hover" | null>(null);
  let inputRef = $state<HTMLInputElement | null>(null);

  // Focus the search once, on open (React's effect with no dependencies).
  $effect(() => {
    inputRef?.focus();
  });

  const run = (action: Action, focus: boolean) => {
    if (action.submenu) {
      submenu = focus ? "focus" : "hover";
    } else {
      action.onSelect();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const action = list.items[list.selected];
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      submenu = null;
      list.move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && action) {
      event.preventDefault();
      run(action, true);
    } else if (event.key === "ArrowRight" && action?.submenu) {
      event.preventDefault();
      submenu = "focus";
    }
  };

  // Keep the submenu's hover and focus from moving this menu's pill. Passed
  // as a spread like React's props: Svelte still delegates them, so
  // `stopPropagation` stops this menu's handlers but not the submenu's own.
  const submenuHandlers = {
    onfocusin: (event: FocusEvent) => event.stopPropagation(),
    onmouseover: (event: MouseEvent) => event.stopPropagation(),
  };
</script>

<DropdownMenuContent
  bind:ref={() => list.listRef, (element) => (list.listRef = element)}
  class="ext-code-block-actions ec-ext-code-block-actions"
  activeItem={list.activeItem}
>
  <SearchInput
    bind:ref={inputRef}
    placeholder={`${toolbar.labels.searchActions}...`}
    aria-label={toolbar.labels.searchActions}
    value={list.query}
    oninput={(event) => {
      submenu = null;
      list.setSearch(event.currentTarget.value);
    }}
    onkeydown={onKeyDown}
  />
  <div class="ext-code-block-menu-label ec-ext-code-block-menu-label">
    {toolbar.labels.code}
  </div>
  {#if list.items.length === 0}
    <div class="ext-code-block-menu-label ec-ext-code-block-menu-label">
      {toolbar.labels.noResults}
    </div>
  {/if}
  {#each list.items as action, index (action.id)}
    <DropdownMenuItem
      aria-haspopup={action.submenu ? "listbox" : undefined}
      aria-expanded={action.submenu ? submenu !== null : undefined}
      onmouseenter={() => {
        list.setSelected(index);
        submenu = action.submenu ? "hover" : null;
      }}
      onclick={() => run(action, true)}
    >
      <action.icon />
      {action.label}
      {@render action.trailing?.()}
    </DropdownMenuItem>
  {/each}
  {#if submenu}
    <div
      class="ext-code-block-submenu absolute top-10 right-[calc(100%+0.5rem)]"
      {...submenuHandlers}
    >
      <LanguageMenu
        value={language}
        onSelect={onLanguage}
        autoFocus={submenu === "focus"}
        onBack={() => {
          submenu = null;
          inputRef?.focus();
        }}
      />
    </div>
  {/if}
</DropdownMenuContent>
