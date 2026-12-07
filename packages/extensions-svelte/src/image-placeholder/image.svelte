<script lang="ts" module>
  const RESIZE_CLASS =
    "ext-image-resize absolute inset-y-0 z-20 flex ec-ext-image-resize cursor-col-resize touch-none items-center";

  const RESIZE_BAR_CLASS = "ext-image-resize-bar ec-ext-image-resize-bar";

  // React's `style={{ width }}` adds `px` to numbers.
  const cssWidth = (width: unknown): string | undefined => {
    if (typeof width === "number") {
      return `width: ${width}px;`;
    }
    if (typeof width === "string" && width) {
      return `width: ${width};`;
    }
    return undefined;
  };
</script>

<script lang="ts">
  import Copy from "@lucide/svelte/icons/copy";
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import Maximize2 from "@lucide/svelte/icons/maximize-2";
  import TextAlignCenter from "@lucide/svelte/icons/text-align-center";
  import TextAlignEnd from "@lucide/svelte/icons/text-align-end";
  import TextAlignStart from "@lucide/svelte/icons/text-align-start";
  import Trash from "@lucide/svelte/icons/trash";
  import type { Attachment } from "svelte/attachments";

  import { useToolbar } from "../core/context";
  import { useEditable } from "../core/editor-state.svelte";
  import type { SvelteNodeViewProps } from "../core/node-view.svelte";
  import NodeViewContent from "../core/node-view-content.svelte";
  import NodeViewWrapper from "../core/node-view-wrapper.svelte";
  import Button from "../ui/button.svelte";
  import DropdownMenuContent from "../ui/dropdown-content.svelte";
  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import DropdownMenu from "../ui/dropdown-menu.svelte";
  import DropdownMenuSeparator from "../ui/dropdown-separator.svelte";
  import Separator from "../ui/separator.svelte";
  import { portal } from "../ui/use-floating.svelte";

  let {
    node,
    editor,
    selected,
    deleteNode,
    updateAttributes,
    getPos,
  }: SvelteNodeViewProps = $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const editable = useEditable(() => editor);
  let imageEl = $state<HTMLImageElement | null>(null);
  let nodeEl: HTMLElement | null = null;
  let resizing = $state(false);
  let resizingPosition = $state<"left" | "right">("left");
  let resizeInitialWidth = $state(0);
  let resizeInitialMouseX = $state(0);
  let openedMore = $state(false);
  let actionBarRect = $state<{ top: number; right: number } | null>(null);

  const attachNode: Attachment<HTMLElement> = (element) => {
    nodeEl = element;
    return () => {
      nodeEl = null;
    };
  };

  $effect(() => {
    if (!selected || resizing) {
      return;
    }
    let frame = 0;
    const loop = () => {
      const el = nodeEl;
      if (el) {
        const rect = el.getBoundingClientRect();
        actionBarRect = { right: rect.right, top: rect.bottom + 12 };
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  });

  const resizeTo = (clientX: number) => {
    let dx = clientX - resizeInitialMouseX;
    if (resizingPosition === "left") {
      dx = resizeInitialMouseX - clientX;
    }
    const newWidth = Math.max(resizeInitialWidth + dx, 150);
    const parentWidth = nodeEl?.parentElement?.offsetWidth || 0;
    if (newWidth < parentWidth) {
      updateAttributes({ width: newWidth });
    }
  };

  const resize = (event: MouseEvent) => {
    if (!resizing) {
      return;
    }
    resizeTo(event.clientX);
  };

  const endResize = () => {
    resizing = false;
    resizeInitialMouseX = 0;
    resizeInitialWidth = 0;
  };

  const handleMouseDown = (position: "left" | "right") => (event: MouseEvent) => {
    event.preventDefault();
    resizing = true;
    resizingPosition = position;
    resizeInitialMouseX = event.clientX;
    if (imageEl) {
      resizeInitialWidth = imageEl.offsetWidth;
    }
  };

  const handleTouchStart =
    (position: "left" | "right") => (event: TouchEvent) => {
      event.preventDefault();
      const touch = event.touches.item(0);
      if (!touch) {
        return;
      }
      resizing = true;
      resizingPosition = position;
      resizeInitialMouseX = touch.clientX;
      if (imageEl) {
        resizeInitialWidth = imageEl.offsetWidth;
      }
    };

  const handleTouchMove = (event: TouchEvent) => {
    if (!resizing) {
      return;
    }
    const touch = event.touches.item(0);
    if (!touch) {
      return;
    }
    resizeTo(touch.clientX);
  };

  const duplicate = () => {
    const pos = getPos();
    if (typeof pos !== "number" || !editor || editor.isDestroyed) {
      return;
    }
    editor
      .chain()
      .focus()
      .insertContentAt(pos + node.nodeSize, node.toJSON())
      .run();
  };

  const viewClass = $derived(
    [
      "ext-image-view group/image",
      node.attrs.align === "left" ? "ext-image-view--left" : "",
      node.attrs.align === "center" ? "ext-image-view--center" : "",
      node.attrs.align === "right" ? "ext-image-view--right" : "",
      selected ? "ext-image-view--selected" : "",
      resizing ? "ext-image-view--resizing" : "",
    ]
      .filter(Boolean)
      .join(" ")
  );
</script>

<svelte:window
  onmousemove={resize}
  onmouseup={endResize}
  ontouchmove={handleTouchMove}
  ontouchend={endResize}
  ontouchcancel={endResize}
/>

<NodeViewWrapper
  class={viewClass}
  style={cssWidth(node.attrs.width)}
  {@attach attachNode}
>
  <img
    bind:this={imageEl}
    class="ext-image-view-img"
    src={node.attrs.src}
    alt={node.attrs.alt}
    title={node.attrs.title}
  />
  {#if node.attrs.title}
    <!-- Like React's `NodeViewContent`, which renders the (absent) node
         content rather than its children: an empty caption box. -->
    <NodeViewContent class="ext-image-view-caption" />
  {/if}

  {#if editable.current}
    <!-- svelte-ignore a11y_no_static_element_interactions (same pointer handlers as the React resize handle) -->
    <div
      class="{RESIZE_CLASS} ext-image-resize--left left-0 justify-start"
      onmousedown={handleMouseDown("left")}
      ontouchstart={handleTouchStart("left")}
    >
      <div class={RESIZE_BAR_CLASS}></div>
    </div>
    <!-- svelte-ignore a11y_no_static_element_interactions (same pointer handlers as the React resize handle) -->
    <div
      class="{RESIZE_CLASS} ext-image-resize--right right-0 justify-end"
      onmousedown={handleMouseDown("right")}
      ontouchstart={handleTouchStart("right")}
    >
      <div class={RESIZE_BAR_CLASS}></div>
    </div>
  {/if}
</NodeViewWrapper>

{#if editable.current && selected && actionBarRect && !resizing}
  <div
    {@attach portal}
    class="ext-image-actions ext-image-actions--floating fixed z-60 ec-ext-image-actions flex items-center"
    style:right="{window.innerWidth - actionBarRect.right}px"
    style:top="{actionBarRect.top}px"
  >
    <Button
      active={node.attrs.align === "left"}
      tooltip={labels.alignLeft}
      class="ext-image-action-btn"
      size="icon-sm"
      onclick={() => updateAttributes({ align: "left" })}
    >
      <TextAlignStart />
    </Button>
    <Button
      active={node.attrs.align === "center"}
      tooltip={labels.alignCenter}
      class="ext-image-action-btn"
      size="icon-sm"
      onclick={() => updateAttributes({ align: "center" })}
    >
      <TextAlignCenter />
    </Button>
    <Button
      active={node.attrs.align === "right"}
      tooltip={labels.alignRight}
      class="ext-image-action-btn"
      size="icon-sm"
      onclick={() => updateAttributes({ align: "right" })}
    >
      <TextAlignEnd />
    </Button>
    <Separator orientation="vertical" />
    <DropdownMenu bind:open={openedMore}>
      {#snippet trigger(props)}
        <Button
          {...props}
          tooltip={labels.imageOptions}
          class="ext-image-action-btn"
          size="icon-sm"
        >
          <Ellipsis />
        </Button>
      {/snippet}
      <DropdownMenuContent class="ext-image-more-content">
        <DropdownMenuItem onclick={duplicate}>
          <Copy />
          {labels.duplicate}
        </DropdownMenuItem>
        <DropdownMenuItem
          onclick={() => updateAttributes({ width: "fit-content" })}
        >
          <Maximize2 />
          {labels.fullWidth}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          danger
          onclick={() => {
            openedMore = false;
            deleteNode();
          }}
        >
          <Trash />
          {labels.deleteImage}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
{/if}
