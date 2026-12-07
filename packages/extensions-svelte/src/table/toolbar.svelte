<!--
  @component
  Table toolbar button, port of the React `TableToolbar`. Outside a table its
  popover is a grid-size picker (drag or click to insert a table with a header
  row); inside a table it lists row, column, header-row, merge/split and
  delete-table actions.

  Props (`ToolbarComponentProps`): `class` (on the trigger button), `editor`
  (else the `ToolbarProvider`'s).
-->
<script lang="ts" module>
  import type { ChainedCommands, Editor } from "@tiptap/core";

  const GRID_INIT_SIZE = 6;
  const GRID_MAX_SIZE = 10;
  const GRID_DEFAULT = { cols: 1, rows: 1 };

  const SECTION_LABEL_CLASS =
    "ext-table-toolbar-label ec-ext-table-toolbar-label";

  const createRange = (length: number) =>
    Array.from({ length }, (_, index) => index + 1);

  const selectionInTable = (editor: Editor): boolean => {
    const head = editor.state.selection.$head;
    for (let { depth } = head; depth > 0; depth -= 1) {
      if (head.node(depth).type.spec.tableRole === "row") {
        return true;
      }
    }
    return false;
  };

  const findFirstCellPos = (editor: Editor): number => {
    let position = -1;
    editor.state.doc.descendants((node, nodePos) => {
      if (position !== -1) {
        return false;
      }
      if (node.type.name === "tableCell" || node.type.name === "tableHeader") {
        position = nodePos + 1;
        return false;
      }
      return true;
    });
    return position;
  };

  const run = (
    editor: Editor | null,
    operation: (chain: ChainedCommands) => ChainedCommands,
    disabled: boolean
  ) => {
    if (!editor || editor.isDestroyed || disabled) {
      return;
    }
    const chain = editor.chain().focus();
    if (!selectionInTable(editor)) {
      const position = findFirstCellPos(editor);
      if (position !== -1) {
        chain.setTextSelection(position);
      }
    }
    operation(chain).run();
  };

  const DISABLED_STATE = {
    canDeleteColumn: false,
    canDeleteRow: false,
    canMerge: false,
    canSplit: false,
    disabled: true,
    headerOn: false,
    inTable: false,
  };

  type PointerHandlerEvent = PointerEvent & {
    currentTarget: EventTarget & HTMLDivElement;
  };
</script>

<script lang="ts">
  import GridIcon from "@lucide/svelte/icons/grid-3x3";

  import { useToolbar, useToolbarEditor } from "../core/context";
  import { extensionPresent } from "../core/detection";
  import { useEditorState } from "../core/editor-state.svelte";
  import type { ToolbarComponentProps } from "../core/types";
  import Button from "../ui/button.svelte";
  import PopoverContent from "../ui/popover-content.svelte";
  import Popover from "../ui/popover.svelte";
  import Separator from "../ui/separator.svelte";
  import { cn } from "../ui/utils";
  import { COLUMN_ACTIONS, ROW_ACTIONS } from "./actions";
  import type { TableAction } from "./actions";
  import TableActionItems from "./table-action-items.svelte";

  let { class: className, editor: editorProp }: ToolbarComponentProps =
    $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
  const editor = useToolbarEditor(() => editorProp);

  let open = $state(false);
  let gridSize = $state({ cols: GRID_INIT_SIZE, rows: GRID_INIT_SIZE });
  let selected = $state(GRID_DEFAULT);
  let selectedNow = GRID_DEFAULT;
  let activePointerId: number | null = null;

  const editorState = useEditorState(
    () => editor.current,
    (edit) =>
      extensionPresent(edit, "table")
        ? {
            canDeleteColumn: edit.can().deleteColumn(),
            canDeleteRow: edit.can().deleteRow(),
            canMerge: edit.can().mergeCells(),
            canSplit: edit.can().splitCell(),
            disabled: false,
            headerOn: edit.isActive("tableHeader"),
            inTable: edit.isActive("table"),
          }
        : DISABLED_STATE
  );
  const tableState = $derived(editorState.current ?? DISABLED_STATE);

  const resetGrid = () => {
    gridSize = { cols: GRID_INIT_SIZE, rows: GRID_INIT_SIZE };
    selectedNow = GRID_DEFAULT;
    selected = GRID_DEFAULT;
  };

  const selectGridSize = (rows: number, cols: number) => {
    if (rows === gridSize.rows && rows < GRID_MAX_SIZE) {
      gridSize = { ...gridSize, rows: gridSize.rows + 1 };
    }
    if (cols === gridSize.cols && cols < GRID_MAX_SIZE) {
      gridSize = { ...gridSize, cols: gridSize.cols + 1 };
    }
    const next = { cols, rows };
    selectedNow = next;
    selected = next;
  };

  const selectCell = (cell: HTMLElement): boolean => {
    const rows = Number(cell.dataset.rows);
    const cols = Number(cell.dataset.cols);
    if (Number.isNaN(rows) || Number.isNaN(cols)) {
      return false;
    }
    selectGridSize(rows, cols);
    return true;
  };

  const selectGridFromPointer = (event: PointerHandlerEvent): boolean => {
    const cell =
      event.target instanceof Element &&
      event.target.closest<HTMLElement>("[data-table-grid-cell]");
    if (cell && event.currentTarget.contains(cell)) {
      return selectCell(cell);
    }
    const elementAtPointer = document.elementFromPoint(
      event.clientX,
      event.clientY
    );
    const fallback = elementAtPointer?.closest<HTMLElement>(
      "[data-table-grid-cell]"
    );
    return fallback ? selectCell(fallback) : false;
  };

  const onPointerDown = (event: PointerHandlerEvent) => {
    if (
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0)
    ) {
      return;
    }
    if (!selectGridFromPointer(event)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    activePointerId = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerHandlerEvent) => {
    if (activePointerId !== null && activePointerId !== event.pointerId) {
      return;
    }
    if (activePointerId !== null) {
      event.preventDefault();
      event.stopPropagation();
    }
    selectGridFromPointer(event);
  };

  const onPointerUp = (event: PointerHandlerEvent) => {
    if (activePointerId !== event.pointerId) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    selectGridFromPointer(event);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    activePointerId = null;
    const { rows, cols } = selectedNow;
    const { current } = editor;
    if (!current || current.isDestroyed || tableState.disabled) {
      return;
    }
    current
      .chain()
      .focus()
      .insertTable({ cols, rows, withHeaderRow: true })
      .run();
    open = false;
  };

  const onPointerCancel = (event: PointerHandlerEvent) => {
    if (activePointerId !== event.pointerId) {
      return;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    activePointerId = null;
  };

  // Native listeners: the picker is a plain `<div>` like React's, which
  // Svelte's a11y check rejects with `on*` handlers.
  const pickerPointerEvents = (node: HTMLDivElement) => {
    const listeners = {
      pointercancel: onPointerCancel,
      pointerdown: onPointerDown,
      pointermove: onPointerMove,
      pointerup: onPointerUp,
    } as const;
    const entries = Object.entries(listeners) as [
      keyof typeof listeners,
      (event: PointerHandlerEvent) => void,
    ][];
    for (const [type, listener] of entries) {
      node.addEventListener(type, listener as EventListener);
    }
    return () => {
      for (const [type, listener] of entries) {
        node.removeEventListener(type, listener as EventListener);
      }
    };
  };

  const select = (action: TableAction) => {
    run(editor.current, action.command, tableState.disabled);
    if (action.id !== "headerRow") {
      open = false;
    }
  };

  const onOpenChange = (next: boolean) => {
    open = next;
    if (next) {
      resetGrid();
    }
  };
</script>

<Popover {open} {onOpenChange} side="bottom" align="start" sideOffset={6}>
  {#snippet trigger(props)}
    <Button
      active={tableState.inTable}
      class={className}
      size="icon-sm"
      disabled={tableState.disabled}
      tooltip={labels.insertTable}
      {...props}
    >
      <GridIcon />
    </Button>
  {/snippet}
  <PopoverContent
    class={cn(
      "ext-table-toolbar-popover flex flex-col ec-ext-table-toolbar-popover",
      tableState.inTable
        ? "ec-ext-table-toolbar-popover-table"
        : "ec-ext-table-toolbar-popover-insert"
    )}
  >
    {#if tableState.inTable}
      <div class="ext-table-grid flex ec-ext-table-grid flex-col" role="menu">
        <p class={SECTION_LABEL_CLASS}>{labels.rows}</p>
        <TableActionItems
          disabled={{ deleteRow: !tableState.canDeleteRow }}
          groups={[ROW_ACTIONS.flat()]}
          {labels}
          onSelect={select}
        />
        <Separator />
        <p class={SECTION_LABEL_CLASS}>{labels.columns}</p>
        <TableActionItems
          disabled={{ deleteColumn: !tableState.canDeleteColumn }}
          groups={[COLUMN_ACTIONS.flat()]}
          {labels}
          onSelect={select}
        />
        <Separator />
        <TableActionItems
          checked={{ headerRow: tableState.headerOn }}
          disabled={{
            mergeCells: !tableState.canMerge,
            splitCell: !tableState.canSplit,
          }}
          groups={[["headerRow", "mergeCells", "splitCell"], ["deleteTable"]]}
          {labels}
          onSelect={select}
        />
      </div>
    {:else}
      <div
        class="ext-table-grid-popover flex flex-col ec-ext-table-grid-popover"
      >
        <div
          class="ext-table-grid ext-table-grid--picker flex ec-ext-table-grid-picker flex-col"
          {@attach pickerPointerEvents}
          style="touch-action: none;"
        >
          {#each createRange(gridSize.rows) as row (row)}
            <div class="ext-table-grid-row flex ec-ext-table-grid-row">
              {#each createRange(gridSize.cols) as col (col)}
                <div
                  class={cn(
                    "ext-table-grid-cell ec-ext-table-grid-cell cursor-pointer",
                    col <= selected.cols &&
                      row <= selected.rows &&
                      "ext-table-grid-cell--selected ec-ext-table-grid-cell-selected"
                  )}
                  data-cols={col}
                  data-rows={row}
                  data-table-grid-cell
                ></div>
              {/each}
            </div>
          {/each}
        </div>
        <div class="ext-table-grid-result ec-ext-table-grid-result">
          {selected.rows} x {selected.cols}
        </div>
      </div>
    {/if}
  </PopoverContent>
</Popover>
