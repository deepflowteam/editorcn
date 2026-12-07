<script lang="ts">
  import { getAllContexts, untrack } from "svelte";

  import { getRichTextEditorContext } from "./core/context";
  import { rememberEditorContexts } from "./core/editor-contexts";
  import type { RichTextEditorContentProps } from "./core/types";
  import { cn } from "./ui/utils";

  let { children, class: className }: RichTextEditorContentProps = $props();

  const context = getRichTextEditorContext();
  let element = $state<HTMLDivElement | null>(null);

  // Let components mounted outside this tree (extension node views) read the
  // editor's context.
  const contexts = getAllContexts();
  $effect(() => {
    const { editor } = context;
    return editor ? rememberEditorContexts(editor, contexts) : undefined;
  });

  // Mount the editor's view into this element, like `EditorContent` in React.
  $effect(() => {
    const { editor } = context;
    const target = element;
    // No `isDestroyed` check: Tiptap reports an editor without a view (the
    // state `createEditor` starts in) as destroyed.
    if (!(editor && target)) {
      return;
    }
    // Mounting emits editor events synchronously; keep whatever state their
    // listeners read out of this effect's dependencies.
    untrack(() => editor.mount(target));
    return () => {
      untrack(() => editor.unmount());
    };
  });
</script>

<div class="relative">
  <div
    bind:this={element}
    class={cn(
      "rte-content editorcn-content w-full",
      context.variant === "default" && "rounded-lg border border-(--rte-hairline) bg-[var(--card,var(--background))]",
      className
    )}
    data-preset={context.preset}
    spellcheck={false}
  ></div>
  {@render children?.()}
</div>
