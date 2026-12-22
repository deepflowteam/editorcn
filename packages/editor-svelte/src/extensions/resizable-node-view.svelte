<script lang="ts" module>
  import type { Snippet } from "svelte";

  import type { SvelteNodeViewProps } from "../core/node-view.svelte";

  export interface ResizableNodeViewProps extends SvelteNodeViewProps {
    children?: Snippet;
    lockAspect?: boolean;
    aspectRatio?: number;
    minWidth?: number;
    maxWidth?: number;
    videoSrc?: string;
    watchUrl?: string;
    onSrcChange?: (src: string) => void;
  }

  type ResizeDirection = "left" | "right" | "bottom" | "corner-bl" | "corner-br";

  const ALIGNMENTS = ["left", "center", "right"] as const;
  const PRESETS = [25, 50, 75, 100] as const;

  const CURSORS: Record<ResizeDirection, string> = {
    bottom: "ns-resize",
    "corner-bl": "nesw-resize",
    "corner-br": "nwse-resize",
    left: "ew-resize",
    right: "ew-resize",
  };

  const ALIGN_LABELS = {
    center: "embedAlignCenterLabel",
    left: "embedAlignLeftLabel",
    right: "embedAlignRightLabel",
  } as const;
</script>

<script lang="ts">
  import { onDestroy } from "svelte";

  import { findRichTextEditorContext } from "../core/context";
  import { useEditorState } from "../core/editor.svelte";
  import { DEFAULT_LABELS } from "../core/labels";
  import NodeViewWrapper from "../core/node-view-wrapper.svelte";
  import AlignIcon from "../icons/align-icon.svelte";
  import DeleteEmbedIcon from "../icons/delete-embed-icon.svelte";
  import EditUrlIcon from "../icons/edit-url-icon.svelte";
  import OpenInYouTubeIcon from "../icons/open-in-youtube-icon.svelte";
  import { cn } from "../ui/utils";

  let {
    node,
    selected,
    updateAttributes,
    deleteNode,
    editor,
    view,
    children,
    lockAspect = false,
    aspectRatio = 16 / 9,
    minWidth = 300,
    maxWidth = 1200,
    videoSrc,
    watchUrl,
    onSrcChange,
  }: ResizableNodeViewProps = $props();

  // Node views get the editor's contexts through `editorContexts`; outside a
  // `RichTextEditor.Root` the English defaults apply.
  const context = findRichTextEditorContext();
  const labels = $derived(context?.labels ?? DEFAULT_LABELS);

  const SELECTOR_BUTTON =
    "rte-embed-selector-btn inline-flex ec-rte-embed-selector-btn cursor-pointer items-center justify-center";

  const SELECTOR_GROUP =
    "rte-embed-selector-group flex items-center ec-rte-embed-selector-group";

  const SELECTOR_DIVIDER =
    "rte-embed-selector-divider ec-rte-embed-selector-divider shrink-0";

  const HANDLE = "rte-resize-handle absolute z-10 ec-rte-resize-handle";

  const EDGE_HANDLE = `${HANDLE} ec-rte-resize-handle-edge after:absolute after:content-['']`;

  const SIDE_HANDLE = `${EDGE_HANDLE} inset-y-0 ec-rte-resize-handle-side cursor-ew-resize after:inset-x-px after:inset-y-1 hover:after:inset-x-0`;

  const CORNER_HANDLE = `${HANDLE} rte-resize-handle--corner ec-rte-resize-handle-corner`;

  let container = $state<HTMLDivElement | null>(null);
  let input = $state<HTMLInputElement | null>(null);
  let isEditingUrl = $state(false);
  // The first value only, like `useState(videoSrc || "")` in React.
  // svelte-ignore state_referenced_locally
  let urlInput = $state(videoSrc || "");
  let isResizing = $state(false);
  let currentDimensions = $state<{ w: number; h: number } | null>(null);

  let resizing: {
    direction: ResizeDirection;
    startX: number;
    startY: number;
    startWidth: number;
    startHeight: number;
    editorWidth: number;
  } | null = null;

  const width = $derived(node.attrs.width as number | undefined);
  const height = $derived(node.attrs.height as number | undefined);
  const align = $derived((node.attrs.align as string) || "center");

  // React re-reads `editor.isEditable` on render; follow `setEditable` here.
  const isEditable = useEditorState(
    () => editor,
    (instance) => (instance ? instance.isEditable : true)
  );

  const getEditorWidth = () => view?.dom?.parentElement?.offsetWidth ?? 800;

  $effect(() => {
    if (isEditingUrl) {
      input?.focus();
    }
  });

  const handleMouseMove = (event: MouseEvent) => {
    const resize = resizing;
    if (!resize) {
      return;
    }

    const effectiveMax = Math.min(maxWidth, resize.editorWidth);

    let newWidth = resize.startWidth;
    let newHeight = resize.startHeight;

    if (resize.direction === "right" || resize.direction === "corner-br") {
      newWidth = Math.max(
        minWidth,
        Math.min(effectiveMax, resize.startWidth + (event.clientX - resize.startX))
      );
    } else if (resize.direction === "left" || resize.direction === "corner-bl") {
      newWidth = Math.max(
        minWidth,
        Math.min(effectiveMax, resize.startWidth - (event.clientX - resize.startX))
      );
    }

    if (
      resize.direction === "bottom" ||
      resize.direction === "corner-br" ||
      resize.direction === "corner-bl"
    ) {
      newHeight = Math.max(
        Math.round(minWidth / aspectRatio),
        Math.min(
          Math.round(effectiveMax / aspectRatio),
          resize.startHeight + (event.clientY - resize.startY)
        )
      );
    }

    if (lockAspect) {
      if (
        resize.direction === "left" ||
        resize.direction === "right" ||
        resize.direction === "corner-br" ||
        resize.direction === "corner-bl"
      ) {
        newHeight = Math.round(newWidth / aspectRatio);
      } else {
        newWidth = Math.round(newHeight * aspectRatio);
      }
    }

    if (container) {
      container.style.width = `${newWidth}px`;
      container.style.height = `${newHeight}px`;
    }
    currentDimensions = { h: newHeight, w: newWidth };
  };

  const handleMouseUp = () => {
    if (!resizing) {
      return;
    }

    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";

    if (container) {
      const w = container.offsetWidth;
      const h = container.offsetHeight;
      updateAttributes({ height: h, width: w });
    }

    resizing = null;
    isResizing = false;
    currentDimensions = null;
  };

  const handleMouseDown = (event: MouseEvent, direction: ResizeDirection) => {
    event.preventDefault();
    event.stopPropagation();

    const editorWidth = getEditorWidth();
    const startWidth = container?.offsetWidth ?? width ?? Math.min(560, editorWidth);
    const startHeight = container?.offsetHeight ?? height ?? 315;

    resizing = {
      direction,
      editorWidth,
      startHeight,
      startWidth,
      startX: event.clientX,
      startY: event.clientY,
    };

    isResizing = true;
    currentDimensions = { h: startHeight, w: startWidth };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    document.body.style.cursor = CURSORS[direction];
    document.body.style.userSelect = "none";
  };

  onDestroy(() => {
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  });

  const handleApplyPreset = (percent: number) => {
    const editorW = getEditorWidth() || 800;
    const targetW = Math.round(
      Math.max(minWidth, Math.min(maxWidth, (editorW * percent) / 100))
    );
    updateAttributes({
      height: Math.round(targetW / aspectRatio),
      width: targetW,
    });
  };

  const handleSaveUrl = () => {
    if (urlInput && onSrcChange) {
      onSrcChange(urlInput);
    } else if (urlInput) {
      updateAttributes({ src: urlInput });
    }
    isEditingUrl = false;
  };

  const onInputKeydown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSaveUrl();
    } else if (event.key === "Escape") {
      isEditingUrl = false;
    }
  };

  const nodeSrc = $derived(node.attrs.src as string | undefined);
</script>

{#snippet embedToolbar()}
  {#if isEditingUrl}
    <div
      class="rte-embed-selector-edit-form flex items-center ec-rte-embed-selector-edit-form"
    >
      <input
        bind:this={input}
        type="text"
        bind:value={urlInput}
        placeholder={labels.embedUrlPlaceholder}
        class="rte-embed-selector-input ec-rte-embed-selector-input outline-none"
        onkeydown={onInputKeydown}
      />
      <button
        type="button"
        onclick={handleSaveUrl}
        class={cn(
          SELECTOR_BUTTON,
          "rte-embed-selector-btn--save ec-rte-embed-selector-btn-save"
        )}
      >
        {labels.embedSaveLabel}
      </button>
      <button type="button" onclick={() => (isEditingUrl = false)} class={SELECTOR_BUTTON}>
        {labels.embedCancelLabel}
      </button>
    </div>
  {:else}
    <div class={SELECTOR_GROUP}>
      {#each ALIGNMENTS as dir (dir)}
        <button
          type="button"
          title={labels[ALIGN_LABELS[dir]]}
          aria-label={labels[ALIGN_LABELS[dir]]}
          class={cn(
            SELECTOR_BUTTON,
            align === dir &&
              "rte-embed-selector-btn--active ec-rte-embed-selector-btn-active"
          )}
          onclick={() => updateAttributes({ align: dir })}
        >
          <AlignIcon {dir} />
        </button>
      {/each}
    </div>

    <div class={SELECTOR_DIVIDER}></div>

    <div class={SELECTOR_GROUP}>
      {#each PRESETS as pct (pct)}
        <button
          type="button"
          title={`${pct}%`}
          class={cn(
            SELECTOR_BUTTON,
            "rte-embed-selector-btn--preset ec-rte-embed-selector-btn-preset"
          )}
          onclick={() => handleApplyPreset(pct)}
        >
          {pct}%
        </button>
      {/each}
    </div>

    <div class={SELECTOR_DIVIDER}></div>

    <div class={SELECTOR_GROUP}>
      {#if videoSrc || nodeSrc}
        <button
          type="button"
          title={labels.embedEditUrlLabel}
          aria-label={labels.embedEditUrlLabel}
          class={SELECTOR_BUTTON}
          onclick={() => {
            urlInput = videoSrc || nodeSrc || "";
            isEditingUrl = true;
          }}
        >
          <EditUrlIcon />
        </button>
      {/if}
      {#if watchUrl}
        <button
          type="button"
          title={labels.embedOpenInYouTubeLabel}
          aria-label={labels.embedOpenInYouTubeLabel}
          class={SELECTOR_BUTTON}
          onclick={() => window.open(watchUrl, "_blank")}
        >
          <OpenInYouTubeIcon />
        </button>
      {/if}
      {#if deleteNode}
        <button
          type="button"
          title={labels.embedDeleteLabel}
          aria-label={labels.embedDeleteLabel}
          class={cn(
            SELECTOR_BUTTON,
            "rte-embed-selector-btn--danger ec-rte-embed-selector-btn-danger"
          )}
          onclick={() => deleteNode()}
        >
          <DeleteEmbedIcon />
        </button>
      {/if}
    </div>
  {/if}
{/snippet}

<NodeViewWrapper
  class="rte-embed-wrapper group/embed"
  data-selected={selected || undefined}
  data-align={align}
>
  <div
    bind:this={container}
    class="rte-embed"
    contenteditable="false"
    style:height={height ? `${height}px` : "auto"}
    style:min-width={`${minWidth}px`}
    style:width={width ? `${width}px` : "100%"}
  >
    {@render children?.()}

    {#if selected && isEditable.current}
      <div
        class="rte-embed-selector pointer-events-auto absolute top-[-46px] left-1/2 z-50 flex ec-rte-embed-selector items-center whitespace-nowrap"
        contenteditable="false"
      >
        {@render embedToolbar()}
      </div>
    {/if}

    {#if isResizing && currentDimensions}
      <div
        class="rte-embed-resize-badge pointer-events-none absolute right-2 bottom-2 z-40 ec-rte-embed-resize-badge"
      >
        {currentDimensions.w} × {currentDimensions.h} px
      </div>
    {/if}

    {#if selected && isEditable.current}
      <div
        class={`${SIDE_HANDLE} rte-resize-handle--left -left-[3px]`}
        onmousedown={(event) => handleMouseDown(event, "left")}
        role="presentation"
      ></div>
      <div
        class={`${SIDE_HANDLE} rte-resize-handle--right -right-[3px]`}
        onmousedown={(event) => handleMouseDown(event, "right")}
        role="presentation"
      ></div>
      <div
        class={`${EDGE_HANDLE} rte-resize-handle--bottom inset-x-0 -bottom-[3px] ec-rte-resize-handle-bottom cursor-ns-resize after:inset-x-1 after:bottom-px hover:after:bottom-0`}
        onmousedown={(event) => handleMouseDown(event, "bottom")}
        role="presentation"
      ></div>
      <div
        class={`${CORNER_HANDLE} rte-resize-handle--corner-bl -bottom-[5px] -left-[5px] cursor-nesw-resize`}
        onmousedown={(event) => handleMouseDown(event, "corner-bl")}
        role="presentation"
      ></div>
      <div
        class={`${CORNER_HANDLE} rte-resize-handle--corner-br -right-[5px] -bottom-[5px] cursor-nwse-resize`}
        onmousedown={(event) => handleMouseDown(event, "corner-br")}
        role="presentation"
      ></div>
    {/if}
  </div>
</NodeViewWrapper>
