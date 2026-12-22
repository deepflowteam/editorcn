<script lang="ts" module>
  import type { EmbedAttributes, EmbedKind } from "./types";

  const MIN_WIDTH: Record<EmbedKind, number> = {
    audio: 240,
    image: 120,
    video: 200,
    youtube: 200,
  };

  const SIDES = [-1, 1];
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import type { Attachment } from "svelte/attachments";

  import type { SvelteNodeViewProps } from "../core/node-view.svelte";
  import NodeViewWrapper from "../core/node-view-wrapper.svelte";
  import { cn } from "../ui/utils";
  import EmbedActions from "./actions.svelte";
  import { dataAttributes, resolveKind } from "./kinds";
  import EmbedMedia from "./media.svelte";

  let {
    attrs,
    deleteNode,
    editable,
    editor,
    getPos,
    node,
    selected,
    updateAttributes,
  }: Pick<
    SvelteNodeViewProps,
    "deleteNode" | "editor" | "getPos" | "node" | "selected"
  > & {
    attrs: EmbedAttributes;
    editable: boolean;
    updateAttributes: (attributes: Partial<EmbedAttributes>) => void;
  } = $props();

  const kind = $derived(resolveKind(attrs.node));
  let wrapper = $state.raw<HTMLElement | null>(null);
  let drag: { side: number; startWidth: number; startX: number } | null = null;
  let dragWidth = $state<number | null>(null);
  let formOpen = $state(false);
  let moreOpen = $state(false);
  let anchor = $state.raw<DOMRect | null>(null);

  const attachWrapper: Attachment<HTMLElement> = (element) => {
    wrapper = element;
    return () => {
      wrapper = null;
    };
  };

  const showActions = $derived(
    editable && selected && Boolean(attrs.uri) && dragWidth === null
  );

  $effect(() => {
    const el = wrapper;
    if (!showActions || !el) {
      return;
    }
    const update = () => {
      untrack(() => {
        anchor = el.getBoundingClientRect();
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      anchor = null;
    };
  });

  const duplicate = () => {
    const pos = getPos();
    if (typeof pos !== "number") {
      return;
    }
    moreOpen = false;
    editor
      .chain()
      .focus()
      .insertContentAt(pos + node.nodeSize, node.toJSON())
      .run();
  };

  type HandleEvent = PointerEvent & { currentTarget: HTMLElement };

  const startResize = (side: number) => (event: HandleEvent) => {
    if (!wrapper) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag = {
      side: attrs.align === "center" ? side * 2 : side,
      startWidth: wrapper.offsetWidth,
      startX: event.clientX,
    };
    dragWidth = wrapper.offsetWidth;
  };

  const moveResize = (event: HandleEvent) => {
    const parent = wrapper?.parentElement;
    if (!drag || !parent) {
      return;
    }
    const next = drag.startWidth + (event.clientX - drag.startX) * drag.side;
    dragWidth = Math.min(Math.max(next, MIN_WIDTH[kind]), parent.clientWidth);
  };

  const endResize = (event: HandleEvent) => {
    const parent = wrapper?.parentElement;
    event.currentTarget.releasePointerCapture(event.pointerId);
    if (drag && dragWidth !== null && parent) {
      updateAttributes({
        width: dragWidth >= parent.clientWidth ? "100%" : Math.round(dragWidth),
      });
    }
    drag = null;
    dragWidth = null;
  };

  const width = $derived(dragWidth ?? attrs.width);
</script>

<NodeViewWrapper
  {@attach attachWrapper}
  class={cn(
    "ext-embed group/embed relative max-w-full ec-ext-embed select-none",
    attrs.align === "left" && "mr-auto",
    attrs.align === "right" && "ml-auto",
    attrs.align === "center" && "mx-auto"
  )}
  style="width: {typeof width === 'number' ? `${width}px` : width};"
  {...dataAttributes(attrs, kind)}
>
  <div
    class={cn(
      "ext-embed-frame ec-ext-embed-frame",
      editable &&
        selected &&
        "ext-embed-frame--selected ec-ext-embed-frame-selected"
    )}
  >
    <div class="ext-embed-panel overflow-hidden ec-ext-embed-panel">
      <EmbedMedia
        interactive={!editable || (selected && dragWidth === null)}
        {kind}
        uri={attrs.uri ?? ""}
      />
    </div>
  </div>
  {#if editable}
    {#each SIDES as side (side)}
      <div
        aria-hidden="true"
        class={cn(
          "ext-embed-resize absolute inset-y-0 z-10 flex ec-ext-embed-resize cursor-col-resize touch-none items-center",
          side < 0 ? "left-0 justify-start" : "right-0 justify-end",
          dragWidth !== null && "ext-embed-resize--active"
        )}
        onpointercancel={endResize}
        onpointerdown={startResize(side)}
        onpointermove={moveResize}
        onpointerup={endResize}
      >
        <div
          class={cn(
            "ext-embed-resize-bar ec-ext-embed-resize-bar",
            (selected || dragWidth !== null) &&
              "ext-embed-resize-bar--visible ec-ext-embed-resize-bar-visible"
          )}
        ></div>
      </div>
    {/each}
  {/if}
</NodeViewWrapper>

{#if showActions && anchor}
  <EmbedActions
    {anchor}
    {attrs}
    {deleteNode}
    {duplicate}
    bind:formOpen
    {kind}
    bind:moreOpen
    {updateAttributes}
  />
{/if}
