import ArrowDownToLine from "@lucide/svelte/icons/arrow-down-to-line";
import ArrowLeftToLine from "@lucide/svelte/icons/arrow-left-to-line";
import ArrowRightToLine from "@lucide/svelte/icons/arrow-right-to-line";
import ArrowUpToLine from "@lucide/svelte/icons/arrow-up-to-line";
import Grid2x2X from "@lucide/svelte/icons/grid-2x2-x";
import PanelTop from "@lucide/svelte/icons/panel-top";
import TableCellsMerge from "@lucide/svelte/icons/table-cells-merge";
import TableCellsSplit from "@lucide/svelte/icons/table-cells-split";
// lucide's `trash-2` is an alias of `trash` (no `.svelte.d.ts` for the alias).
import Trash2 from "@lucide/svelte/icons/trash";
import type { ChainedCommands } from "@tiptap/core";

import type { IconComponent } from "../core/icon";
import type { ExtensionLabelKey } from "../core/labels";

export type TableCommand = (chain: ChainedCommands) => ChainedCommands;

export type TableActionId =
  | "addColumnLeft"
  | "addColumnRight"
  | "addRowAbove"
  | "addRowBelow"
  | "deleteColumn"
  | "deleteRow"
  | "deleteTable"
  | "headerRow"
  | "mergeCells"
  | "splitCell";

export interface TableAction {
  command: TableCommand;
  danger?: boolean;
  icon: IconComponent;
  id: TableActionId;
  label: ExtensionLabelKey;
}

export const TABLE_ACTIONS: Record<TableActionId, TableAction> = {
  addColumnLeft: {
    command: (c) => c.addColumnBefore(),
    icon: ArrowLeftToLine,
    id: "addColumnLeft",
    label: "addColumnLeft",
  },
  addColumnRight: {
    command: (c) => c.addColumnAfter(),
    icon: ArrowRightToLine,
    id: "addColumnRight",
    label: "addColumnRight",
  },
  addRowAbove: {
    command: (c) => c.addRowBefore(),
    icon: ArrowUpToLine,
    id: "addRowAbove",
    label: "addRowAbove",
  },
  addRowBelow: {
    command: (c) => c.addRowAfter(),
    icon: ArrowDownToLine,
    id: "addRowBelow",
    label: "addRowBelow",
  },
  deleteColumn: {
    command: (c) => c.deleteColumn(),
    danger: true,
    icon: Trash2,
    id: "deleteColumn",
    label: "deleteColumn",
  },
  deleteRow: {
    command: (c) => c.deleteRow(),
    danger: true,
    icon: Trash2,
    id: "deleteRow",
    label: "deleteRow",
  },
  deleteTable: {
    command: (c) => c.deleteTable(),
    danger: true,
    icon: Grid2x2X,
    id: "deleteTable",
    label: "deleteTable",
  },
  headerRow: {
    command: (c) => c.toggleHeaderRow(),
    icon: PanelTop,
    id: "headerRow",
    label: "headerRow",
  },
  mergeCells: {
    command: (c) => c.mergeCells(),
    icon: TableCellsMerge,
    id: "mergeCells",
    label: "mergeCells",
  },
  splitCell: {
    command: (c) => c.splitCell(),
    icon: TableCellsSplit,
    id: "splitCell",
    label: "splitCell",
  },
};

export const ROW_ACTIONS: TableActionId[][] = [
  ["addRowAbove", "addRowBelow"],
  ["deleteRow"],
];

export const COLUMN_ACTIONS: TableActionId[][] = [
  ["addColumnLeft", "addColumnRight"],
  ["deleteColumn"],
];
