import { act, cleanup, render, waitFor } from "@testing-library/svelte";
import { afterEach, describe, expect, it } from "vitest";

import Harness from "./__tests__/bubble-menu-harness.svelte";

const renderMenu = async () => {
  const view = render(Harness);
  await waitFor(() => {
    expect(view.container.querySelector(".ProseMirror")).not.toBeNull();
  });
  const editor = view.component.getEditor();
  if (!editor) {
    throw new Error("editor was not created");
  }
  return { ...view, editor };
};

const menu = () => document.querySelector(".rte-bubble-menu");

// The plugin shows the menu after its update delay.
const shown = () =>
  waitFor(() => {
    expect(menu()).not.toBeNull();
  });

describe("RichTextEditor.BubbleMenu", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders children before the built-in buttons", async () => {
    const { editor } = await renderMenu();
    await act(() => {
      editor.commands.setTextSelection({ from: 1, to: 6 });
    });
    await shown();
    const element = menu();
    const first = element?.firstElementChild;
    expect(first instanceof HTMLElement && first.dataset.testid).toBe(
      "custom-item"
    );
    // A separator, then the built-in mark buttons.
    expect(element?.querySelectorAll("button").length).toBeGreaterThan(1);
  });

  it("hides after a hideBubbleMenu transaction until the selection changes", async () => {
    const { editor } = await renderMenu();
    await act(() => {
      editor.commands.setTextSelection({ from: 1, to: 6 });
    });
    await shown();

    await act(() => {
      editor.view.dispatch(editor.state.tr.setMeta("hideBubbleMenu", true));
    });
    expect(menu()).toBeNull();

    // Same selection: still hidden.
    await act(() => {
      editor.view.dispatch(editor.state.tr.insertText("!", 12));
    });
    expect(menu()).toBeNull();

    await act(() => {
      editor.commands.setTextSelection({ from: 1, to: 3 });
    });
    await shown();
  });
});
