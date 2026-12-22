<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  export interface BottomBarProps {
    editor: Editor;
  }

  const SCROLLABLE = /auto|scroll|overlay|hidden/;

  const findScrollParent = (element: HTMLElement) => {
    for (
      let parent = element.parentElement;
      parent && parent !== document.body && parent !== document.documentElement;
      parent = parent.parentElement
    ) {
      if (SCROLLABLE.test(getComputedStyle(parent).overflowY)) {
        return parent;
      }
    }
    return null;
  };
</script>

<script lang="ts">
  import AlignSelector from "./bubble-menu/align-selector.svelte";
  import ColorSelector from "./bubble-menu/color-selector.svelte";
  import LinkSelector from "./bubble-menu/link-selector.svelte";
  import NodeSelector from "./bubble-menu/node-selector.svelte";
  import TextButtons from "./bubble-menu/text-buttons.svelte";
  import { findBlockEditorContext } from "./core/context";
  import { AddBlockIcon } from "./icons/icons";
  import { Button, Separator } from "./ui";

  let { editor }: BottomBarProps = $props();

  const context = findBlockEditorContext();
  const items = $derived(context?.bubbleMenuItems);

  let bar = $state<HTMLDivElement | null>(null);

  $effect(() => {
    const viewport = window.visualViewport;
    if (!viewport || !bar) {
      return;
    }
    const element = bar;
    const scroller = findScrollParent(element);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bottom = scroller
          ? scroller.getBoundingClientRect().top + scroller.clientTop + scroller.clientHeight
          : window.innerHeight;
        const inset = bottom - viewport.offsetTop - viewport.height;
        element.style.setProperty("--block-editor-keyboard-inset", `${Math.max(0, inset)}px`);
      });
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    window.addEventListener("scroll", update, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("scroll", update, { capture: true });
    };
  });

  const handleAdd = () => {
    const from = editor.state.selection.$from;
    const chain = editor.chain().focus();
    if (from.depth > 0 && from.parent.textContent) {
      const pos = from.after();
      chain.insertContentAt(pos, { type: "paragraph" }).setTextSelection(pos + 1);
    }
    chain.insertContent("/").run();
  };

  const hasTextAlign = $derived(
    editor.extensionManager.extensions.some((ext) => ext.name === "textAlign")
  );
</script>

<div
  bind:this={bar}
  data-editor-dock
  class="block-editor-bottom-bar sticky bottom-(--block-editor-keyboard-inset,0px) z-20 hidden ec-block-editor-bottom-bar before:pointer-events-none before:absolute before:top-0 before:bottom-0 before:left-0 before:z-1 before:content-[''] after:pointer-events-none after:absolute after:top-0 after:right-0 after:bottom-0 after:z-1 after:content-[''] [@media(hover:none)_and_(pointer:coarse)]:block [&_.block-editor-bubble-dropdown]:top-auto [&_.block-editor-bubble-dropdown]:bottom-full [&_.block-editor-bubble-dropdown]:left-2 [&_.block-editor-bubble-dropdown]:origin-bottom-left [&_.block-editor-bubble-dropdown]:overflow-y-auto"
>
  <div
    class="block-editor-bottom-bar-scroll flex ec-block-editor-bottom-bar-scroll items-center overflow-x-auto [&::-webkit-scrollbar]:hidden [&>div]:static!"
  >
    {#if items}
      {@render items()}
      <Separator />
    {/if}
    <Button aria-label="Add block" onmousedown={(e) => e.preventDefault()} onclick={handleAdd}>
      <AddBlockIcon />
    </Button>
    <NodeSelector {editor} />
    <Separator />
    <TextButtons {editor} />
    <Separator />
    <ColorSelector {editor} />
    <LinkSelector {editor} />
    {#if hasTextAlign}
      <Separator />
      <AlignSelector {editor} />
    {/if}
  </div>
</div>
