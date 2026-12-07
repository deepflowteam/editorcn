<!--
  @component
  The full emoji picker, port of the React `EmojiPicker`: search, category
  tabs, a keyboard-navigable grid, recents (localStorage) and skin tones.

  Props: `onSelect(emoji)` with the toned emoji, `class`.
-->
<script lang="ts" module>
  import Apple from "@lucide/svelte/icons/apple";
  import Clock from "@lucide/svelte/icons/clock";
  import Flag from "@lucide/svelte/icons/flag";
  import Hash from "@lucide/svelte/icons/hash";
  import Lightbulb from "@lucide/svelte/icons/lightbulb";
  import PawPrint from "@lucide/svelte/icons/paw-print";
  import Plane from "@lucide/svelte/icons/plane";
  import Search from "@lucide/svelte/icons/search";
  import Smile from "@lucide/svelte/icons/smile";
  import Trophy from "@lucide/svelte/icons/trophy";
  import Users from "@lucide/svelte/icons/users";

  export interface EmojiPickerProps {
    class?: string;
    onSelect: (emoji: string) => void;
  }

  const TABS = [
    { icon: Clock, id: "recent", label: "Recent" },
    { icon: Smile, id: "smileys", label: "Smileys" },
    { icon: Users, id: "people", label: "People" },
    { icon: PawPrint, id: "nature", label: "Nature" },
    { icon: Apple, id: "food", label: "Food & drink" },
    { icon: Plane, id: "travel", label: "Travel & places" },
    { icon: Trophy, id: "activities", label: "Activities" },
    { icon: Lightbulb, id: "objects", label: "Objects" },
    { icon: Hash, id: "symbols", label: "Symbols" },
    { icon: Flag, id: "flags", label: "Flags" },
  ];

  const ICON_TAB =
    "ext-emoji-tab flex ec-ext-emoji-tab items-center justify-center outline-none";

  const EMOJI_BUTTON =
    "ext-emoji-option flex ec-ext-emoji-option items-center justify-center outline-none";

  const SWATCH = "ext-emoji-swatch ec-ext-emoji-swatch outline-none";

  const SCROLLBAR = "ec-ext-emoji-scrollbar";

  const capitalize = (text: string) =>
    text.charAt(0).toUpperCase() + text.slice(1);

  const nearestInRow = (
    buttons: HTMLElement[],
    current: HTMLElement,
    direction: 1 | -1
  ) => {
    const candidates = buttons.filter((button) =>
      direction > 0
        ? button.offsetTop > current.offsetTop
        : button.offsetTop < current.offsetTop
    );
    if (candidates.length === 0) {
      return null;
    }
    const tops = candidates.map((button) => button.offsetTop);
    const rowTop = direction > 0 ? Math.min(...tops) : Math.max(...tops);
    let best: HTMLElement | null = null;
    for (const button of candidates) {
      if (
        button.offsetTop === rowTop &&
        (!best ||
          Math.abs(button.offsetLeft - current.offsetLeft) <
            Math.abs(best.offsetLeft - current.offsetLeft))
      ) {
        best = button;
      }
    }
    return best;
  };

  // React's `autoFocus`: focus the element once it is mounted.
  const autofocus = (node: HTMLElement) => {
    node.focus();
  };
</script>

<script lang="ts">
  import { cn } from "../ui/utils";
  import type { EmojiEntry, EmojiGroup } from "./utils";
  import {
    EMOJI_GROUPS,
    SKIN_TONES,
    findEmoji,
    loadRecent,
    loadTone,
    rememberEmoji,
    saveTone,
    searchEmoji,
    withTone,
  } from "./utils";

  let { class: className, onSelect }: EmojiPickerProps = $props();

  let query = $state("");
  let tone = $state(loadTone());
  let toning = $state(false);
  const initialRecent = loadRecent();
  let recent = $state.raw(initialRecent);
  let active = $state(initialRecent.length > 0 ? "recent" : "smileys");
  let preview = $state.raw<EmojiEntry | null>(null);
  let viewport = $state<HTMLDivElement | null>(null);
  let search = $state<HTMLInputElement | null>(null);
  let pendingJump: string | null = null;

  const searching = $derived(query.trim().length > 0);

  const sections = $derived.by<EmojiGroup[]>(() => {
    if (searching) {
      return [
        { emojis: searchEmoji(query), id: "search", label: "Search results" },
      ];
    }
    const recents = recent.flatMap((emoji) => findEmoji(emoji) ?? []);
    return recents.length > 0
      ? [{ emojis: recents, id: "recent", label: "Recent" }, ...EMOJI_GROUPS]
      : EMOJI_GROUPS;
  });

  const tabs = $derived(
    TABS.filter((tab) => tab.id !== "recent" || recent.length > 0)
  );

  const scrollToSection = (id: string) => {
    const node = viewport?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    viewport?.scrollTo({ top: node?.offsetTop ?? 0 });
  };

  $effect(() => {
    void sections;
    if (pendingJump) {
      scrollToSection(pendingJump);
      pendingJump = null;
    }
  });

  const jumpTo = (id: string) => {
    active = id;
    if (searching) {
      pendingJump = id;
      query = "";
      return;
    }
    scrollToSection(id);
  };

  const pick = (entry: EmojiEntry) => {
    recent = rememberEmoji(entry);
    onSelect(withTone(entry, tone));
  };

  const onScroll = () => {
    const el = viewport;
    if (!el || searching) {
      return;
    }
    const nodes = [...el.querySelectorAll<HTMLElement>("[data-section]")];
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const current = atBottom
      ? nodes.at(-1)
      : nodes.findLast((node) => node.offsetTop - 4 <= el.scrollTop);
    active = current?.dataset.section ?? sections[0]?.id ?? "smileys";
  };

  const emojiButtons = () => [
    ...(viewport?.querySelectorAll<HTMLElement>("[data-emoji]") ?? []),
  ];

  const onGridKeyDown = (event: KeyboardEvent) => {
    const buttons = emojiButtons();
    const index = buttons.indexOf(document.activeElement as HTMLElement);
    const current = buttons[index];
    if (!current) {
      return;
    }
    let next: HTMLElement | null | undefined;
    if (event.key === "ArrowLeft") {
      next = buttons[index - 1];
    } else if (event.key === "ArrowRight") {
      next = buttons[index + 1];
    } else if (event.key === "ArrowDown") {
      next = nearestInRow(buttons, current, 1);
    } else if (event.key === "ArrowUp") {
      next = nearestInRow(buttons, current, -1) ?? search;
    } else {
      return;
    }
    event.preventDefault();
    next?.focus();
    next?.scrollIntoView({ block: "nearest" });
  };

  const onSearchInput = (
    event: Event & { currentTarget: EventTarget & HTMLInputElement }
  ) => {
    query = event.currentTarget.value;
    viewport?.scrollTo({ top: 0 });
  };

  const onSearchKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      emojiButtons()[0]?.focus();
    }
    const composing = event.isComposing || event.keyCode === 229;
    if (event.key === "Enter" && !composing) {
      event.preventDefault();
      const first = sections[0]?.emojis[0];
      if (first) {
        pick(first);
      }
    }
  };

  const chooseTone = (index: number) => {
    tone = index;
    saveTone(index);
    toning = false;
    requestAnimationFrame(() => search?.focus());
  };

  const empty = $derived(
    sections.every((section) => section.emojis.length === 0)
  );
</script>

<div class={cn("ext-emoji-picker flex ec-ext-emoji-picker flex-col", className)}>
  <div class="ec-ext-emoji-search">
    <div class="relative">
      <Search
        class="pointer-events-none absolute top-1/2 left-2.5 ec-ext-emoji-search-icon"
      />
      <input
        bind:this={search}
        {@attach autofocus}
        aria-label="Search emoji"
        class="ext-input ec-ext-emoji-input outline-none [&::-webkit-search-cancel-button]:hidden"
        oninput={onSearchInput}
        onkeydown={onSearchKeyDown}
        placeholder="Search emoji"
        type="search"
        value={query}
      />
    </div>
  </div>

  <div
    aria-label="Emoji categories"
    class="flex items-center justify-between ec-ext-emoji-categories"
    role="tablist"
  >
    {#each tabs as tab (tab.id)}
      <button
        aria-label={tab.label}
        aria-selected={!searching && active === tab.id}
        class={ICON_TAB}
        onclick={() => jumpTo(tab.id)}
        role="tab"
        title={tab.label}
        type="button"
      >
        <tab.icon />
      </button>
    {/each}
  </div>

  <div
    bind:this={viewport}
    class={cn(
      "relative ec-ext-emoji-viewport shrink overflow-y-auto",
      SCROLLBAR
    )}
    onscroll={onScroll}
  >
    {#if empty}
      <p class="ec-ext-emoji-empty">No emoji found</p>
    {:else}
      {#each sections as section, sectionIndex (section.id)}
        {#if section.emojis.length > 0}
          <section aria-label={section.label} data-section={section.id}>
            <h3 class="sticky top-0 z-10 ec-ext-emoji-section-label">
              {section.label}
            </h3>
            <div class="grid grid-cols-8">
              {#each section.emojis as entry, index (entry.emoji)}
                <button
                  aria-label={entry.name}
                  class={EMOJI_BUTTON}
                  data-emoji="true"
                  onclick={() => pick(entry)}
                  onfocus={() => (preview = entry)}
                  onkeydown={onGridKeyDown}
                  onmouseenter={() => (preview = entry)}
                  tabindex={sectionIndex === 0 && index === 0 ? 0 : -1}
                  type="button"
                >
                  {withTone(entry, tone)}
                </button>
              {/each}
            </div>
          </section>
        {/if}
      {/each}
    {/if}
  </div>

  <div class="flex ec-ext-emoji-footer items-center">
    {#if toning}
      <span class="ec-ext-emoji-tone-label flex-1 truncate">Skin tone</span>
      <fieldset class="flex items-center ec-ext-emoji-tones">
        <legend class="sr-only">Skin tone</legend>
        {#each SKIN_TONES as option, index (option.label)}
          <button
            {@attach tone === index && autofocus}
            aria-label={option.label}
            aria-pressed={tone === index}
            class={SWATCH}
            onclick={() => chooseTone(index)}
            style:background={option.swatch}
            title={option.label}
            type="button"
          ></button>
        {/each}
      </fieldset>
    {:else}
      <span aria-hidden="true" class="ec-ext-emoji-preview-glyph">
        {preview ? withTone(preview, tone) : "🙂"}
      </span>
      <span
        class={cn(
          "flex ec-ext-emoji-preview flex-1 flex-col",
          preview ? "ec-ext-emoji-preview-active" : "ec-ext-emoji-preview-idle"
        )}
      >
        <span class="truncate ec-ext-emoji-preview-name">
          {preview ? capitalize(preview.name) : "Pick an emoji"}
        </span>
        {#if preview?.shortcodes[0]}
          <span class="truncate ec-ext-emoji-preview-shortcode">
            :{preview.shortcodes[0]}:
          </span>
        {/if}
      </span>
      <button
        aria-label={`Skin tone: ${SKIN_TONES[tone]?.label ?? "Default"}`}
        class="flex ec-ext-emoji-tone-btn items-center justify-center outline-none"
        onclick={() => (toning = true)}
        title="Skin tone"
        type="button"
      >
        <span
          class="ec-ext-emoji-tone-swatch"
          style:background={SKIN_TONES[tone]?.swatch}
        ></span>
      </button>
    {/if}
  </div>
</div>
