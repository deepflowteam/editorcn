<!--
  @component
  Row and column grips for the table under the pointer (or, on touch and pen,
  the table holding the selection), port of the React `TableHoverOverlay`.
  Render it next to the editor, inside a positioned container: it is an
  absolutely positioned, zero-size anchor that measures the hovered table
  every animation frame and places the grips (each with a row/column action
  menu), the add dots (selection mode) and the edge add buttons (pointer
  mode) over it.

  Props (`ToolbarComponentProps`): `editor` (else the `ToolbarProvider`'s).
  Renders nothing unless the editor has the table extension and is editable.
-->
<script lang="ts" module>
  import type { Editor } from "@tiptap/core";

  interface Box {
    bottom: number;
    height: number;
    left: number;
    right: number;
    top: number;
    width: number;
  }

  interface Span {
    size: number;
    start: number;
  }

  interface OverlayLayout {
    cellAtEnd: boolean;
    clippedBottom: boolean;
    clippedRight: boolean;
    column: Span | null;
    offset: { left: number; top: number };
    rows: Span[];
    table: Box;
    visible: { height: number; width: number };
  }

  type OverlayMode = "pointer" | "selection";

  interface GripGeometry {
    addAt: number | null;
    cross: number;
    span: Span;
  }

  const GRIP_THICKNESS = 12;
  const GRIP_GAP = 4;
  const GRIP_INSET = 2;
  const MIN_SLICE = 16;
  const DOT_SIZE = 20;
  const ADD_SIZE = 20;
  const ADD_GAP = 6;

  const GRIP_CLASS =
    "ext-table-grip group/grip absolute z-2 ec-ext-table-grip before:absolute before:content-['']";

  const COLUMN_GRIP_CLASS =
    "ext-table-grip--column before:inset-x-0 before:-top-1 before:-bottom-1 [@media(pointer:coarse)]:before:-top-7";

  const ROW_GRIP_CLASS =
    "ext-table-grip--row before:inset-y-0 before:-right-1 before:-left-1 [@media(pointer:coarse)]:before:-left-7";

  const DOT_CLASS =
    "ext-table-add-dot absolute z-3 ec-ext-table-add-dot before:absolute before:-inset-1 before:content-[''] [@media(pointer:coarse)]:before:-inset-3";

  const ADD_CLASS = "ext-table-add absolute ec-ext-table-add";

  /** React's numeric `style` object, as a `px` style string. */
  const pxStyle = (style: Record<string, number>): string =>
    Object.entries(style)
      .map(([property, value]) => `${property}: ${value}px;`)
      .join(" ");

  const toBox = (
    left: number,
    top: number,
    right: number,
    bottom: number
  ): Box => ({
    bottom,
    height: bottom - top,
    left,
    right,
    top,
    width: right - left,
  });

  const intersect = (a: Box, b: Box): Box =>
    toBox(
      Math.max(a.left, b.left),
      Math.max(a.top, b.top),
      Math.min(a.right, b.right),
      Math.min(a.bottom, b.bottom)
    );

  const isCollapsed = (box: Box): boolean => box.width <= 0 || box.height <= 0;

  const clientBox = (node: HTMLElement): Box => {
    const r = node.getBoundingClientRect();
    const left = r.left + node.clientLeft;
    const top = r.top + node.clientTop;
    return toBox(left, top, left + node.clientWidth, top + node.clientHeight);
  };

  const visibleBounds = (dom: HTMLElement): Box | null => {
    let bounds: Box | null = null;
    for (let node: HTMLElement | null = dom; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.overflowX === "visible" && style.overflowY === "visible") {
        continue;
      }
      const box = clientBox(node);
      bounds = bounds ? intersect(bounds, box) : box;
      if (isCollapsed(bounds)) {
        return null;
      }
    }
    if (bounds) {
      return bounds;
    }
    const r = dom.getBoundingClientRect();
    return toBox(r.left, r.top, r.right, r.bottom);
  };

  const measureLayout = (
    anchor: HTMLElement,
    dom: HTMLElement,
    table: HTMLElement,
    cell: HTMLElement | null
  ): OverlayLayout | null => {
    const visible = visibleBounds(dom);
    if (!visible || !table.isConnected) {
      return null;
    }

    const tRect = table.getBoundingClientRect();
    const tableBox = toBox(tRect.left, tRect.top, tRect.right, tRect.bottom);
    let tableBounds = intersect(tableBox, visible);

    const scroller = table.closest<HTMLElement>(".tableWrapper");
    if (scroller) {
      const sBox = clientBox(scroller);
      tableBounds = intersect(
        tableBounds,
        toBox(sBox.left, tableBounds.top, sBox.right, tableBounds.bottom)
      );
    }

    if (isCollapsed(tableBounds)) {
      return null;
    }

    const anchorRect = anchor.getBoundingClientRect();
    const rowElements = [...table.querySelectorAll("tr")];
    const cellRect =
      cell?.isConnected && table.contains(cell)
        ? cell.getBoundingClientRect()
        : null;

    const originX = visible.left;
    const originY = visible.top;

    return {
      cellAtEnd: cellRect !== null && cellRect.right >= tableBox.right - 1,
      clippedBottom: tableBox.bottom > tableBounds.bottom + 1,
      clippedRight: tableBox.right > tableBounds.right + 1,
      column: cellRect
        ? { size: cellRect.width, start: cellRect.left - originX }
        : null,
      offset: {
        left: visible.left - anchorRect.left,
        top: visible.top - anchorRect.top,
      },
      rows: rowElements.map((rowEl) => {
        const r = rowEl.getBoundingClientRect();
        return { size: r.height, start: r.top - originY };
      }),
      table: toBox(
        tableBounds.left - originX,
        tableBounds.top - originY,
        tableBounds.right - originX,
        tableBounds.bottom - originY
      ),
      visible: { height: visible.height, width: visible.width },
    };
  };

  const visibleSlice = (span: Span, from: number, to: number): Span | null => {
    const start = Math.max(span.start, from);
    const end = Math.min(span.start + span.size, to);
    return end - start < MIN_SLICE ? null : { size: end - start, start };
  };

  const borderWithin = (
    span: Span,
    from: number,
    to: number
  ): number | null => {
    const border = span.start + span.size;
    return border >= from - 0.5 && border <= to + 0.5 ? border : null;
  };

  const columnGeometry = (
    layout: OverlayLayout,
    withAdd: boolean
  ): GripGeometry | null => {
    const { column } = layout;
    if (!column) {
      return null;
    }
    const { table } = layout;
    const span = visibleSlice(column, table.left, table.right);
    if (!span) {
      return null;
    }
    return {
      addAt: withAdd ? borderWithin(column, table.left, table.right) : null,
      cross: Math.max(0, table.top - GRIP_GAP - GRIP_THICKNESS),
      span,
    };
  };

  const rowGeometry = (
    layout: OverlayLayout,
    index: number | null,
    withAdd: boolean
  ): GripGeometry | null => {
    const row = index === null ? undefined : layout.rows[index];
    if (!row) {
      return null;
    }
    const { table } = layout;
    const span = visibleSlice(row, table.top, table.bottom);
    if (!span) {
      return null;
    }
    return {
      addAt: withAdd ? borderWithin(row, table.top, table.bottom) : null,
      cross: Math.max(0, table.left - GRIP_GAP - GRIP_THICKNESS),
      span,
    };
  };

  const gripLength = (geometry: GripGeometry): number =>
    geometry.span.size -
    GRIP_INSET * 2 -
    (geometry.addAt === null ? 0 : DOT_SIZE / 2);

  const edgeVisibility = (
    layout: OverlayLayout | null,
    withAdd: boolean,
    column: GripGeometry | null,
    row: GripGeometry | null,
    hoveredRow: number | null
  ): { column: boolean; row: boolean } => {
    if (!layout || withAdd) {
      return { column: false, row: false };
    }
    const { cellAtEnd, clippedBottom, clippedRight, rows, table, visible } =
      layout;
    return {
      column:
        column !== null &&
        cellAtEnd &&
        !clippedRight &&
        table.right + ADD_GAP + ADD_SIZE <= visible.width,
      row:
        row !== null &&
        hoveredRow === rows.length - 1 &&
        !clippedBottom &&
        table.bottom + ADD_GAP + ADD_SIZE <= visible.height,
    };
  };

  const selectedCell = (editor: Editor): HTMLElement | null => {
    try {
      const { node } = editor.view.domAtPos(editor.state.selection.from);
      const element = node instanceof HTMLElement ? node : node.parentElement;
      const cell = element?.closest<HTMLElement>("td, th") ?? null;
      return cell && editor.view.dom.contains(cell) ? cell : null;
    } catch {
      return null;
    }
  };
</script>

<script lang="ts">
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import EllipsisVertical from "@lucide/svelte/icons/ellipsis-vertical";
  import Plus from "@lucide/svelte/icons/plus";

  import { useToolbar, useToolbarEditor } from "../core/context";
  import { extensionPresent } from "../core/detection";
  import { useEditable, useEditorState } from "../core/editor-state.svelte";
  import type { ToolbarComponentProps } from "../core/types";
  import Button from "../ui/button.svelte";
  import DropdownMenuContent from "../ui/dropdown-content.svelte";
  import DropdownMenu from "../ui/dropdown-menu.svelte";
  import { cn } from "../ui/utils";
  import { COLUMN_ACTIONS, ROW_ACTIONS } from "./actions";
  import type { TableAction, TableCommand } from "./actions";
  import TableActionItems from "./table-action-items.svelte";

  let { editor: editorProp }: ToolbarComponentProps = $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const editor = useToolbarEditor(() => editorProp);
  const editable = useEditable(() => editor.current);
  // The editor's DOM once its view is mounted (and `null` once destroyed).
  const editorDom = useEditorState(
    () => editor.current,
    (edit) => (edit.isDestroyed ? null : (edit.view.dom as HTMLElement))
  );

  let anchor: HTMLDivElement | undefined = $state();
  let activeTable: HTMLElement | null = null;
  let activeCell: HTMLElement | null = null;
  let hideTimer: ReturnType<typeof setTimeout> | null = null;
  let lastPointer = "mouse";
  let currentMode = "pointer" as OverlayMode;

  let layout: OverlayLayout | null = $state.raw(null);
  let hoveredCol: number | null = $state(null);
  let hoveredRow: number | null = $state(null);
  let mode = $state<OverlayMode>("pointer");
  let colMenuOpen = $state(false);
  let rowMenuOpen = $state(false);

  const hasTable = $derived(
    editorDom.current ? extensionPresent(editor.current, "table") : false
  );
  const isActive = $derived(hoveredCol !== null || hoveredRow !== null);

  const cancelHide = () => {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  };

  const resetHover = () => {
    activeTable = null;
    activeCell = null;
    layout = null;
    hoveredCol = null;
    hoveredRow = null;
    colMenuOpen = false;
    rowMenuOpen = false;
  };

  const scheduleHide = () => {
    cancelHide();
    hideTimer = setTimeout(resetHover, 200);
  };

  const switchMode = (next: OverlayMode) => {
    currentMode = next;
    mode = next;
  };

  const recompute = () => {
    const table = activeTable;
    const { current } = editor;
    const dom =
      current && !current.isDestroyed
        ? (current.view.dom as HTMLElement)
        : undefined;
    layout =
      table && anchor && dom
        ? measureLayout(anchor, dom, table, activeCell)
        : null;
  };

  const trackCell = (cell: HTMLElement) => {
    const table = cell.closest<HTMLElement>("table");
    const rowEl = cell.parentElement;
    if (!table || !rowEl) {
      return;
    }
    if (activeTable !== table) {
      colMenuOpen = false;
      rowMenuOpen = false;
    }
    activeTable = table;
    activeCell = cell;
    const colIdx = [...rowEl.children].indexOf(cell);
    const rowIdx = [...table.querySelectorAll("tr")].indexOf(
      rowEl as HTMLTableRowElement
    );
    if (colIdx !== -1) {
      hoveredCol = colIdx;
    }
    if (rowIdx !== -1) {
      hoveredRow = rowIdx;
    }
    recompute();
  };

  $effect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      lastPointer = e.pointerType;
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
    };
  });

  $effect(() => {
    const { current } = editor;
    const dom = editorDom.current;
    if (!current || !dom) {
      return;
    }

    const handleOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        return;
      }
      const target = e.target as HTMLElement;
      if (!dom.contains(target)) {
        return;
      }
      const tableWrapper = target.closest?.(".tableWrapper") as
        | HTMLElement
        | null
        | undefined;
      if (!tableWrapper) {
        scheduleHide();
        return;
      }

      cancelHide();

      const cell = target.closest?.("td, th") as HTMLElement | undefined;
      if (!cell?.closest("table")) {
        if (activeTable && !tableWrapper.contains(activeTable)) {
          scheduleHide();
        }
        return;
      }

      switchMode("pointer");
      trackCell(cell);
    };

    const handleLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        return;
      }
      const related = e.relatedTarget as HTMLElement | null;
      if (
        related &&
        (anchor?.contains(related) ||
          (related instanceof HTMLElement &&
            Boolean(related.closest("[data-ext-floating]"))))
      ) {
        cancelHide();
        return;
      }
      scheduleHide();
    };

    const handleSelection = () => {
      if (lastPointer === "mouse" || current.isDestroyed) {
        return;
      }
      const cell = selectedCell(current);
      if (cell) {
        cancelHide();
        switchMode("selection");
        trackCell(cell);
      } else if (currentMode === "selection") {
        resetHover();
      }
    };

    const handleDocumentOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || currentMode !== "pointer") {
        return;
      }
      const target = e.target as Element;
      if (
        dom.contains(target) ||
        anchor?.contains(target) ||
        target.closest?.("[data-ext-floating]")
      ) {
        return;
      }
      scheduleHide();
    };

    const handleTap = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        requestAnimationFrame(handleSelection);
      }
    };

    dom.addEventListener("pointerover", handleOver);
    dom.addEventListener("pointerleave", handleLeave);
    dom.addEventListener("pointerup", handleTap);
    current.on("selectionUpdate", handleSelection);
    document.addEventListener("pointerover", handleDocumentOver, true);
    return () => {
      dom.removeEventListener("pointerover", handleOver);
      dom.removeEventListener("pointerleave", handleLeave);
      dom.removeEventListener("pointerup", handleTap);
      document.removeEventListener("pointerover", handleDocumentOver, true);
      current.off("selectionUpdate", handleSelection);
      cancelHide();
      resetHover();
    };
  });

  $effect(() => {
    if (!isActive) {
      return;
    }
    let frame: number;
    const loop = () => {
      recompute();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
    };
  });

  const withAdd = $derived(mode === "selection");
  const column = $derived(
    layout && hoveredCol !== null ? columnGeometry(layout, withAdd) : null
  );
  const row = $derived(layout ? rowGeometry(layout, hoveredRow, withAdd) : null);

  // React closes a menu during render once its grip is gone.
  $effect.pre(() => {
    if (column === null && colMenuOpen) {
      colMenuOpen = false;
    }
    if (row === null && rowMenuOpen) {
      rowMenuOpen = false;
    }
  });

  const cellAt = (rowIdx: number, colIdx: number): HTMLElement | undefined => {
    const table = activeTable;
    if (!table) {
      return undefined;
    }
    const rowEl = table.querySelectorAll("tr")[rowIdx];
    const cell = rowEl?.children[colIdx] as HTMLElement | undefined;
    return cell?.tagName === "TD" || cell?.tagName === "TH" ? cell : undefined;
  };

  const runCellOp = (cell: HTMLElement | undefined, op: TableCommand) => {
    const { current } = editor;
    if (!current || current.isDestroyed || cell === undefined) {
      return;
    }
    const pos = current.view.posAtDOM(cell, 0, 0);
    if (pos === null || pos === undefined) {
      return;
    }
    op(current.chain().focus().setTextSelection(pos)).run();
  };

  const runColumnOp = (op: TableCommand) => {
    const cell = activeCell;
    runCellOp(cell?.isConnected ? cell : undefined, op);
  };

  const runRowOp = (op: TableCommand) => {
    runCellOp(cellAt(hoveredRow ?? 0, 0), op);
  };

  // A native listener, like React's, so it runs before the document's
  // capture-phase handler gets to schedule a hide.
  const cancelHideOnOver = (node: HTMLElement) => {
    node.addEventListener("pointerover", cancelHide);
    return () => node.removeEventListener("pointerover", cancelHide);
  };

  const edge = $derived(
    edgeVisibility(layout, withAdd, column, row, hoveredRow)
  );
</script>

{#snippet grip(
  axis: "column" | "row",
  geometry: GripGeometry,
  menuOpen: boolean,
  onAdd: () => void,
  onOpenChange: (open: boolean) => void,
  onSelect: (action: TableAction) => void
)}
  {@const isColumn = axis === "column"}
  {@const length = gripLength(geometry)}
  {@const crossCenter = geometry.cross + GRIP_THICKNESS / 2}
  <DropdownMenu
    open={menuOpen}
    {onOpenChange}
    side={isColumn ? "bottom" : "right"}
  >
    {#snippet trigger(props)}
      <Button
        class={cn(GRIP_CLASS, isColumn ? COLUMN_GRIP_CLASS : ROW_GRIP_CLASS)}
        data-state={menuOpen ? "open" : "closed"}
        style={pxStyle(
          isColumn
            ? {
                height: GRIP_THICKNESS,
                left: geometry.span.start + GRIP_INSET,
                top: geometry.cross,
                width: length,
              }
            : {
                height: length,
                left: geometry.cross,
                top: geometry.span.start + GRIP_INSET,
                width: GRIP_THICKNESS,
              }
        )}
        tooltip={isColumn ? labels.columnActions : labels.rowActions}
        tooltipSide="top"
        {...props}
      >
        {#if isColumn}
          <Ellipsis />
        {:else}
          <EllipsisVertical />
        {/if}
      </Button>
    {/snippet}
    <DropdownMenuContent>
      <TableActionItems
        groups={isColumn ? COLUMN_ACTIONS : ROW_ACTIONS}
        {labels}
        {onSelect}
      />
    </DropdownMenuContent>
  </DropdownMenu>
  {#if geometry.addAt !== null}
    <Button
      class={DOT_CLASS}
      style={pxStyle(
        isColumn
          ? {
              left: geometry.addAt - DOT_SIZE / 2,
              top: crossCenter - DOT_SIZE / 2,
            }
          : {
              left: crossCenter - DOT_SIZE / 2,
              top: geometry.addAt - DOT_SIZE / 2,
            }
      )}
      tooltip={isColumn ? labels.addColumnRight : labels.addRowBelow}
      tooltipSide="top"
      onclick={onAdd}
    >
      <Plus />
    </Button>
  {/if}
{/snippet}

{#if hasTable && editable.current}
  <div
    bind:this={anchor}
    class="ext-table-overlay absolute top-0 left-0 ec-ext-table-overlay overflow-visible"
    {@attach cancelHideOnOver}
  >
    {#if layout}
      <div
        class="ext-table-clip pointer-events-none absolute overflow-hidden *:pointer-events-auto"
        style={pxStyle({
          height: layout.visible.height,
          left: layout.offset.left,
          top: layout.offset.top,
          width: layout.visible.width,
        })}
      >
        {#if column}
          {@render grip(
            "column",
            column,
            colMenuOpen,
            () => runColumnOp((c) => c.addColumnAfter()),
            (open) => {
              colMenuOpen = open;
            },
            (action) => {
              runColumnOp(action.command);
              colMenuOpen = false;
            }
          )}
        {/if}
        {#if row}
          {@render grip(
            "row",
            row,
            rowMenuOpen,
            () => runRowOp((c) => c.addRowAfter()),
            (open) => {
              rowMenuOpen = open;
            },
            (action) => {
              runRowOp(action.command);
              rowMenuOpen = false;
            }
          )}
        {/if}
        {#if edge.column}
          <Button
            class={cn(ADD_CLASS, "ext-table-add--column")}
            style={pxStyle({
              height: layout.table.height,
              left: layout.table.right + ADD_GAP,
              top: layout.table.top,
              width: ADD_SIZE,
            })}
            tooltip={labels.addColumn}
            onclick={() => runColumnOp((c) => c.addColumnAfter())}
          >
            <Plus />
          </Button>
        {/if}
        {#if edge.row}
          <Button
            class={cn(ADD_CLASS, "ext-table-add--row")}
            style={pxStyle({
              height: ADD_SIZE,
              left: layout.table.left,
              top: layout.table.bottom + ADD_GAP,
              width: layout.table.width,
            })}
            tooltip={labels.addRow}
            onclick={() => runRowOp((c) => c.addRowAfter())}
          >
            <Plus />
          </Button>
        {/if}
      </div>
    {/if}
  </div>
{/if}
