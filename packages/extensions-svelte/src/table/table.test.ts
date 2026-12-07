import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Harness from "./__tests__/harness.svelte";

const TABLE =
  "<table><tbody>" +
  "<tr><th><p>A</p></th><th><p>B</p></th></tr>" +
  "<tr><td><p>1</p></td><td><p>2</p></td></tr>" +
  "</tbody></table>";

const setup = async (content: string, withTable = true) => {
  let editor: Editor | undefined;
  render(Harness, {
    content,
    onEditor: (instance: Editor) => {
      editor = instance;
    },
    withTable,
  });
  await tick();
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  return editor;
};

const findTable = (editor: Editor): PMNode | undefined => {
  let table: PMNode | undefined;
  editor.state.doc.descendants((node) => {
    if (table || node.type.name === "table") {
      table ??= node;
      return false;
    }
    return true;
  });
  return table;
};

const shape = (editor: Editor) => {
  const table = findTable(editor);
  if (!table) {
    return null;
  }
  const rows: number[] = [];
  for (let index = 0; index < table.childCount; index += 1) {
    rows.push(table.child(index).childCount);
  }
  return rows;
};

const firstCellPos = (editor: Editor, type = "tableCell"): number => {
  let pos = -1;
  editor.state.doc.descendants((node, nodePos) => {
    if (pos !== -1) {
      return false;
    }
    if (node.type.name === type) {
      pos = nodePos + 2;
      return false;
    }
    return true;
  });
  return pos;
};

const pointer = (type: string, target: Element) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      button: 0,
      cancelable: true,
      isPrimary: true,
      pointerId: 1,
      pointerType: "mouse",
    })
  );

const ecTokens = () =>
  [...document.querySelectorAll("[class]")].flatMap((element) =>
    [...element.classList].filter((name) => name.startsWith("ec-"))
  );

const openToolbar = async () => {
  await fireEvent.click(screen.getByRole("button", { name: "Insert table" }));
  await tick();
};

const menuItem = (name: string) =>
  [
    ...document.querySelectorAll<HTMLButtonElement>("[data-dropdown-item]"),
  ].find((item) => item.textContent?.trim() === name);

describe("TableToolbar", () => {
  afterEach(cleanup);

  it("inserts a table of the size picked on the grid", async () => {
    const editor = await setup("<p>hello</p>");
    await openToolbar();

    const picker = document.querySelector(".ext-table-grid--picker");
    expect(picker).not.toBeNull();
    expect(picker?.querySelectorAll("[data-table-grid-cell]")).toHaveLength(36);
    expect(
      document.querySelector(".ext-table-grid-result")?.textContent?.trim()
    ).toBe("1 x 1");

    const cell = document.querySelector("[data-rows='3'][data-cols='4']");
    if (!cell) {
      throw new Error("no grid cell");
    }
    pointer("pointerdown", cell);
    await tick();
    expect(
      document.querySelector(".ext-table-grid-result")?.textContent?.trim()
    ).toBe("3 x 4");
    expect(
      document.querySelectorAll(".ext-table-grid-cell--selected")
    ).toHaveLength(12);

    pointer("pointerup", cell);
    await tick();

    expect(shape(editor)).toStrictEqual([4, 4, 4]);
    expect(findTable(editor)?.child(0).child(0).type.name).toBe("tableHeader");
    expect(document.querySelector(".ext-table-grid--picker")).toBeNull();
    expect(ecTokens()).toStrictEqual([]);
  });

  it("grows the grid when the pointer reaches its last row or column", async () => {
    await setup("<p>hello</p>");
    await openToolbar();
    const corner = document.querySelector("[data-rows='6'][data-cols='6']");
    if (!corner) {
      throw new Error("no grid cell");
    }
    pointer("pointermove", corner);
    await tick();
    expect(document.querySelectorAll(".ext-table-grid-row")).toHaveLength(7);
    expect(
      document.querySelectorAll(".ext-table-grid-row")[0]?.children
    ).toHaveLength(7);
  });

  it("adds and deletes rows and columns from the table menu", async () => {
    const editor = await setup(TABLE);
    editor.commands.setTextSelection(firstCellPos(editor));
    await tick();
    expect(shape(editor)).toStrictEqual([2, 2]);

    await openToolbar();
    expect(
      document.querySelector(".ext-table-grid[role='menu']")
    ).not.toBeNull();
    menuItem("Insert row below")?.click();
    await tick();
    expect(shape(editor)).toStrictEqual([2, 2, 2]);
    // The menu closes after every action but the header row toggle.
    expect(menuItem("Insert row below")).toBeUndefined();

    await openToolbar();
    menuItem("Insert column right")?.click();
    await tick();
    expect(shape(editor)).toStrictEqual([3, 3, 3]);

    await openToolbar();
    menuItem("Delete row")?.click();
    await tick();
    expect(shape(editor)).toStrictEqual([3, 3]);

    await openToolbar();
    menuItem("Delete column")?.click();
    await tick();
    expect(shape(editor)).toStrictEqual([2, 2]);

    await openToolbar();
    expect(ecTokens()).toStrictEqual([]);
    menuItem("Delete table")?.click();
    await tick();
    expect(shape(editor)).toBeNull();
  });

  it("toggles the header row and keeps the menu open", async () => {
    const editor = await setup(TABLE);
    editor.commands.setTextSelection(firstCellPos(editor, "tableHeader"));
    await tick();
    await openToolbar();

    const header = menuItem("Header row");
    expect(header?.getAttribute("role")).toBe("menuitemcheckbox");
    expect(header?.getAttribute("aria-checked")).toBe("true");
    header?.click();
    await tick();
    expect(findTable(editor)?.child(0).child(0).type.name).toBe("tableCell");
    expect(menuItem("Header row")?.getAttribute("aria-checked")).toBe("false");
    expect(menuItem("Insert row above")?.getAttribute("role")).toBe("menuitem");
  });

  it("is disabled without the table extension", async () => {
    await setup("<p>hello</p>", false);
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Insert table" })
        .disabled
    ).toBeTruthy();
    expect(document.querySelector(".ext-table-overlay")).toBeNull();
  });
});

const box = (left: number, top: number, width: number, height: number) =>
  ({
    bottom: top + height,
    height,
    left,
    right: left + width,
    top,
    width,
    x: left,
    y: top,
  }) as DOMRect;

describe("TableHoverOverlay", () => {
  // happy-dom has no layout: give the table a 2x2 grid of 100x40 cells at
  // (20, 20) inside a 400x300 editor so the overlay has something to measure
  // (`clientWidth`/`clientHeight` follow the stubbed rects).
  beforeEach(() => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
      function rect(this: Element) {
        if (this.classList.contains("ProseMirror")) {
          return box(0, 0, 400, 300);
        }
        const table = this.closest("table");
        if (this.tagName === "TABLE") {
          const rows = this.querySelectorAll("tr").length;
          const cols = this.querySelector("tr")?.children.length ?? 0;
          return box(20, 20, cols * 100, rows * 40);
        }
        if (table && this.tagName === "TR") {
          const index = [...table.querySelectorAll("tr")].indexOf(
            this as HTMLTableRowElement
          );
          const cols = this.children.length;
          return box(20, 20 + index * 40, cols * 100, 40);
        }
        if (table && (this.tagName === "TD" || this.tagName === "TH")) {
          const row = this.parentElement as HTMLTableRowElement;
          const rowIndex = [...table.querySelectorAll("tr")].indexOf(row);
          const colIndex = [...row.children].indexOf(this);
          return box(20 + colIndex * 100, 20 + rowIndex * 40, 100, 40);
        }
        if (this.classList.contains("tableWrapper")) {
          return box(0, 20, 400, 80);
        }
        // happy-dom reports no `overflow: visible`, so every ancestor of the
        // editor counts as a clipping box: make them roomy.
        return box(0, 0, 1000, 1000);
      }
    );
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(
      function width(this: Element) {
        return this.getBoundingClientRect().width;
      }
    );
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(
      function height(this: Element) {
        return this.getBoundingClientRect().height;
      }
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const hoverCell = async (editor: Editor, row: number, col: number) => {
    const cell = editor.view.dom.querySelectorAll("tr")[row]?.children[col];
    const target = cell?.querySelector("p");
    if (!target) {
      throw new Error("no cell");
    }
    pointer("pointerover", target);
    await tick();
  };

  it("renders an empty anchor until a cell is hovered", async () => {
    await setup(TABLE);
    const overlay = document.querySelector(".ext-table-overlay");
    expect(overlay).not.toBeNull();
    expect(overlay?.children).toHaveLength(0);
  });

  it("shows row and column grips for the hovered cell", async () => {
    const editor = await setup(TABLE);
    await hoverCell(editor, 1, 1);

    const columnGrip = document.querySelector<HTMLElement>(
      ".ext-table-grip--column"
    );
    const rowGrip = document.querySelector<HTMLElement>(".ext-table-grip--row");
    expect(columnGrip?.getAttribute("aria-label")).toBe("Column actions");
    expect(rowGrip?.getAttribute("aria-label")).toBe("Row actions");
    // Column 1 starts at x=120; the grip sits above the table (y=20-4-12).
    expect(columnGrip?.style.left).toBe("122px");
    expect(columnGrip?.style.top).toBe("4px");
    expect(columnGrip?.style.width).toBe("96px");
    // Row 1 starts at y=60; the grip sits left of the table (x=20-4-12).
    expect(rowGrip?.style.top).toBe("62px");
    expect(rowGrip?.style.left).toBe("4px");
    expect(rowGrip?.dataset.state).toBe("closed");

    // Pointer mode on the last row and column also shows the edge adders.
    expect(document.querySelector(".ext-table-add--column")).not.toBeNull();
    expect(document.querySelector(".ext-table-add--row")).not.toBeNull();
    expect(document.querySelector(".ext-table-add-dot")).toBeNull();
    expect(ecTokens()).toStrictEqual([]);
  });

  it("hides the edge adders away from the last row and column", async () => {
    const editor = await setup(TABLE);
    await hoverCell(editor, 0, 0);
    expect(document.querySelector(".ext-table-grip--column")).not.toBeNull();
    expect(document.querySelector(".ext-table-add--column")).toBeNull();
    expect(document.querySelector(".ext-table-add--row")).toBeNull();
  });

  it("runs row and column actions from the grip menus", async () => {
    const editor = await setup(TABLE);
    await hoverCell(editor, 1, 0);

    const rowGrip = document.querySelector<HTMLElement>(".ext-table-grip--row");
    rowGrip?.click();
    await tick();
    expect(rowGrip?.dataset.state).toBe("open");
    expect(menuItem("Insert row above")).toBeDefined();
    expect(menuItem("Insert column left")).toBeUndefined();
    expect(ecTokens()).toStrictEqual([]);
    menuItem("Insert row below")?.click();
    await tick();
    expect(shape(editor)).toStrictEqual([2, 2, 2]);
    expect(menuItem("Insert row below")).toBeUndefined();

    await hoverCell(editor, 0, 1);
    document.querySelector<HTMLElement>(".ext-table-grip--column")?.click();
    await tick();
    menuItem("Delete column")?.click();
    await tick();
    expect(shape(editor)).toStrictEqual([1, 1, 1]);
  });

  it("adds a row and a column with the edge buttons", async () => {
    const editor = await setup(TABLE);
    await hoverCell(editor, 1, 1);
    document.querySelector<HTMLElement>(".ext-table-add--row")?.click();
    await tick();
    expect(shape(editor)).toStrictEqual([2, 2, 2]);

    await hoverCell(editor, 2, 1);
    document.querySelector<HTMLElement>(".ext-table-add--column")?.click();
    await tick();
    expect(shape(editor)).toStrictEqual([3, 3, 3]);
  });

  it("hides the grips after the pointer leaves the editor", async () => {
    vi.useFakeTimers();
    try {
      const editor = await setup(TABLE);
      await hoverCell(editor, 0, 0);
      expect(document.querySelector(".ext-table-grip--row")).not.toBeNull();

      pointer("pointerover", document.body);
      vi.advanceTimersByTime(199);
      await tick();
      expect(document.querySelector(".ext-table-grip--row")).not.toBeNull();
      vi.advanceTimersByTime(1);
      await tick();
      expect(document.querySelector(".ext-table-grip--row")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("follows the selection on touch, with add dots", async () => {
    const editor = await setup(TABLE);
    document.dispatchEvent(
      new PointerEvent("pointerdown", { pointerType: "touch" })
    );
    editor.commands.setTextSelection(firstCellPos(editor));
    await tick();

    expect(document.querySelector(".ext-table-grip--row")).not.toBeNull();
    expect(document.querySelectorAll(".ext-table-add-dot")).toHaveLength(2);
    expect(document.querySelector(".ext-table-add--row")).toBeNull();

    const dot = [
      ...document.querySelectorAll<HTMLElement>(".ext-table-add-dot"),
    ].find((item) => item.getAttribute("aria-label") === "Insert row below");
    dot?.click();
    await tick();
    expect(shape(editor)).toStrictEqual([2, 2, 2]);
  });
});
