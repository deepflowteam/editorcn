<script lang="ts">
  import { getRichTextEditorContext } from "./core/context";
  import type { RichTextEditorFooterProps, WordCountInfo } from "./core/types";
  import { cn } from "./ui/utils";

  let {
    children,
    class: className,
    sticky = false,
    stickyOffset = 0,
    showWordCount = false,
    wordCountClass,
    wordCountFormatter,
  }: RichTextEditorFooterProps = $props();

  const context = getRichTextEditorContext();

  interface CharacterCountStorage {
    characters: () => number;
    words: () => number;
  }

  const count = (): WordCountInfo | null => {
    const { editor } = context;
    if (!editor || editor.isDestroyed) {
      return null;
    }
    const storage = (editor.storage as unknown as Record<string, unknown>)
      .characterCount as CharacterCountStorage | undefined;
    return {
      characters: storage?.characters() ?? 0,
      words: storage?.words() ?? 0,
    };
  };

  let wordCount = $state<WordCountInfo | null>(null);

  // Recount at most once a frame, and only when the document changed.
  $effect(() => {
    const { editor } = context;
    if (!(editor && showWordCount)) {
      wordCount = null;
      return;
    }
    let frame: number | null = null;
    const schedule = () => {
      if (frame !== null) {
        return;
      }
      frame = requestAnimationFrame(() => {
        frame = null;
        wordCount = count();
      });
    };
    const onTransaction = ({
      transaction,
    }: {
      transaction: { docChanged: boolean };
    }) => {
      if (transaction.docChanged) {
        schedule();
      }
    };
    editor.on("transaction", onTransaction);
    schedule();
    return () => {
      editor.off("transaction", onTransaction);
      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
    };
  });

  const bottom = $derived(
    typeof stickyOffset === "number" ? `${stickyOffset}px` : stickyOffset
  );
</script>

{#if showWordCount || children}
  <div
    class={cn(
      "rte-footer z-1 flex min-h-9 gap-2 rounded-es-[calc(var(--radius)+3px)] rounded-ee-[calc(var(--radius)+3px)] border-t border-(--rte-hairline) bg-(--rte-strip) px-3 py-1.5 text-[0.75rem] text-muted-foreground flex-wrap items-center justify-between",
      context.variant !== "default" && `rte-footer--${context.variant}`,
      context.variant === "default" && "min-h-8 rounded-none border-t-0 bg-transparent px-2 pt-1 pb-0",
      context.variant === "compact" && "rounded-none last:rounded-es-[calc(var(--radius)-1px)] last:rounded-ee-[calc(var(--radius)-1px)]",
      sticky && "sticky bottom-0 bg-[color-mix(in_srgb,var(--rte-strip)_80%,transparent)] backdrop-blur-lg",
      className
    )}
    data-sticky={sticky ? "" : undefined}
    style:bottom={sticky ? bottom : undefined}
  >
    {#if showWordCount && wordCount}
      <span
        class={cn(
          "rte-footer-word-count inline-flex items-center gap-1.5 text-[0.75rem] whitespace-nowrap",
          wordCountClass
        )}
      >
        {#if wordCountFormatter}
          {wordCountFormatter(wordCount)}
        {:else}
          <span
            class="rte-footer-word-count-stat inline-flex items-baseline gap-1"
          >
            <span class="rte-footer-word-count-number font-medium text-foreground tabular-nums">
              {wordCount.words}
            </span>
            <span class="rte-footer-word-count-unit text-muted-foreground">
              words
            </span>
          </span>
          <span
            class="rte-footer-word-count-separator size-[3px] rounded-full bg-[color-mix(in_srgb,var(--muted-foreground)_45%,transparent)] shrink-0"
            aria-hidden="true"
          ></span>
          <span
            class="rte-footer-word-count-stat inline-flex items-baseline gap-1"
          >
            <span class="rte-footer-word-count-number font-medium text-foreground tabular-nums">
              {wordCount.characters}
            </span>
            <span class="rte-footer-word-count-unit text-muted-foreground">
              characters
            </span>
          </span>
        {/if}
      </span>
    {/if}
    {@render children?.()}
  </div>
{/if}
