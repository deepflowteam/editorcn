<!--
  @component
  The emoji picker in a floating panel at a document position, port of the
  React `EmojiPickerMenu`. Opened by `openEmojiPicker` (see `picker-menu.ts`);
  closes on Escape or a pointerdown outside.
-->
<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  export interface EmojiPickerMenuProps {
    editor: Editor;
    onClose: () => void;
    position: number;
  }

  const MARGIN = 8;
  const OFFSET = 6;

  const clamp = (value: number, size: number, limit: number) =>
    Math.max(MARGIN, Math.min(value, limit - size - MARGIN));
</script>

<script lang="ts">
  import PopoverContent from "../ui/popover-content.svelte";
  import EmojiPicker from "./picker.svelte";

  let { editor, onClose, position }: EmojiPickerMenuProps = $props();

  let ref = $state<HTMLDivElement | null>(null);

  $effect(() => {
    const node = ref;
    let frame = 0;
    const place = () => {
      if (node?.isConnected && !editor.isDestroyed) {
        const caret = editor.view.coordsAtPos(position);
        const { offsetHeight: height, offsetWidth: width } = node;
        const below = window.innerHeight - caret.bottom - OFFSET - MARGIN;
        const above = caret.top - OFFSET - MARGIN;
        const top =
          below < height && above > below
            ? caret.top - OFFSET - height
            : caret.bottom + OFFSET;
        node.style.left = `${clamp(caret.left, width, window.innerWidth)}px`;
        node.style.top = `${clamp(top, height, window.innerHeight)}px`;
        node.style.opacity = "1";
      }
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  });

  $effect(() => {
    const close = onClose;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref?.contains(event.target as Node)) {
        close();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  });
</script>

<div
  bind:this={ref}
  data-ext-floating
  style="left: 0; opacity: 0; position: fixed; top: 0; z-index: 60;"
>
  <PopoverContent role="dialog" aria-label="Emoji" class="ec-ext-emoji-popover">
    <EmojiPicker
      onSelect={(emoji) => {
        onClose();
        editor.chain().focus().insertContentAt(position, emoji).run();
      }}
    />
  </PopoverContent>
</div>
