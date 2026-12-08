import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/svelte";
import type { JSONContent } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NotePage } from "../note-page";
import type { Note } from "../note-page";
import { countWords, SLASH_ITEMS } from "../note-page/utils";
import { created, getEditor, run } from "./helpers";

const BODY: JSONContent = {
  content: [
    { content: [{ text: "Two words", type: "text" }], type: "paragraph" },
  ],
  type: "doc",
};

const title = () => screen.getByRole("textbox", { name: "Title" });

describe("note-page template", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the title, word count and body", async () => {
    render(NotePage, { initialContent: BODY, initialTitle: "Q4 planning" });
    const editor = await getEditor();
    await created(editor);
    expect((title() as HTMLTextAreaElement).value).toBe("Q4 planning");
    expect(document.querySelector("header")?.textContent).toContain(
      "Q4 planning"
    );
    expect(screen.getByText(/2\s+words/)).toBeTruthy();
    expect(editor.view.dom.getAttribute("aria-label")).toBe("Page content");
    expect(document.querySelector(".block-editor")).not.toBeNull();
  });

  it("falls back to the title placeholder in the header", async () => {
    render(NotePage, { titlePlaceholder: "Untitled page" });
    await getEditor();
    expect(document.querySelector("header")?.textContent).toContain(
      "Untitled page"
    );
  });

  it("reports title and body changes", async () => {
    const onChange = vi.fn<(note: Note) => void>();
    render(NotePage, { initialContent: BODY, onChange });
    const editor = await getEditor();
    await fireEvent.input(title(), { target: { value: "New\ntitle" } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "New title" })
    );
    await run(() => editor.commands.insertContentAt(1, "Only "));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "New title" })
    );
    expect(screen.getByText(/3\s+words/)).toBeTruthy();
  });

  it("moves the text after the caret into the body on Enter", async () => {
    render(NotePage, { initialContent: BODY, initialTitle: "Plan review" });
    const editor = await getEditor();
    const textarea = title() as HTMLTextAreaElement;
    textarea.setSelectionRange(4, 4);
    await fireEvent.keyDown(textarea, { key: "Enter" });
    await waitFor(() => {
      expect(textarea.value).toBe("Plan");
    });
    expect(editor.state.doc.firstChild?.textContent).toBe("review");
    expect(editor.state.doc.childCount).toBe(2);
  });

  it("counts words and offers the toggle block", () => {
    expect(countWords("  one two\nthree ")).toBe(3);
    expect(SLASH_ITEMS.some((item) => item.id === "toggle")).toBeTruthy();
  });
});
