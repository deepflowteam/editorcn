import { cleanup, render, waitFor } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { tick } from "svelte";
import { afterEach, describe, expect, it } from "vitest";

import Harness from "./__tests__/harness.svelte";

const setup = async () => {
  let editor: Editor | undefined;
  render(Harness, {
    onEditor: (instance: Editor) => {
      editor = instance;
    },
  });
  await tick();
  await tick();
  if (!editor) {
    throw new Error("no editor");
  }
  return editor;
};

describe("SvelteNodeViewRenderer", () => {
  afterEach(cleanup);

  it("renders the component with the same DOM shape as @tiptap/react", async () => {
    const editor = await setup();
    const { dom } = editor.view;
    const outer = dom.querySelector(".node-box");
    expect(outer).not.toBeNull();
    const wrapper = outer?.querySelector("[data-node-view-wrapper].test-box");
    expect((wrapper as HTMLElement | null | undefined)?.dataset.tone).toBe(
      "quiet"
    );
    const content = wrapper?.querySelector(
      ".test-box-content[data-node-view-content] > [data-node-view-content-react]"
    );
    expect(content?.textContent).toBe("inside");
  });

  it("reads ToolbarProvider context through the editor's contexts", async () => {
    const editor = await setup();
    expect(
      editor.view.dom.querySelector(".test-box-button")?.textContent
    ).toContain("Custom label");
  });

  it("re-renders on attribute updates from inside the view", async () => {
    const editor = await setup();
    const button =
      editor.view.dom.querySelector<HTMLButtonElement>(".test-box-button");
    button?.click();
    await tick();
    expect(editor.getJSON().content?.[1]?.attrs?.tone).toBe("loud");
    expect(
      editor.view.dom.querySelector<HTMLElement>(".test-box")?.dataset.tone
    ).toBe("loud");
    expect(button?.textContent).toContain("loud");
  });

  it("keeps the content editable through ProseMirror", async () => {
    const editor = await setup();
    const position = editor.state.doc.content.size - 2;
    editor.commands.insertContentAt(position, " more");
    await tick();
    expect(
      editor.view.dom.querySelector(".test-box-content")?.textContent
    ).toBe("inside more");
  });

  it("tracks node selection", async () => {
    const editor = await setup();
    let boxPos = -1;
    for (let index = 0; index < editor.state.doc.childCount; index += 1) {
      if (editor.state.doc.child(index).type.name === "box") {
        boxPos = editor.state.doc.resolve(0).posAtIndex(index);
      }
    }
    editor.commands.setNodeSelection(boxPos);
    const outer = editor.view.dom.querySelector(".node-box");
    await waitFor(() => {
      expect(
        outer?.classList.contains("ProseMirror-selectednode")
      ).toBeTruthy();
      expect(outer?.textContent).toContain("selected");
    });
  });

  it("unmounts the component when the node is removed", async () => {
    const editor = await setup();
    editor.commands.setContent("<p>only text</p>");
    await tick();
    expect(editor.view.dom.querySelector(".test-box")).toBeNull();
  });
});
