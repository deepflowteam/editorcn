import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/svelte";
import type { JSONContent } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SimpleDocumentEditor } from "../simple-document-editor";
import { initials, readState } from "../simple-document-editor/utils";
import { getEditor, run } from "./helpers";

const footer = () => document.querySelector("footer")?.textContent ?? "";

describe("simple-document-editor template", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the sample document with breadcrumb, toolbar and status bar", async () => {
    render(SimpleDocumentEditor, {});
    const editor = await getEditor();
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav.textContent).toContain("Product");
    expect(nav.textContent).toContain("Onboarding redesign");
    expect(editor.getText()).toContain("first-run experience");
    for (const label of [
      "Undo",
      "Font",
      "Text color",
      "Task list",
      "Indent",
      "Outdent",
      "Text alignment",
      "More options",
    ]) {
      expect(screen.getByRole("button", { name: label })).toBeTruthy();
    }
    await waitFor(() => {
      expect(footer()).toMatch(/\d+ words/);
    });
    expect(footer()).toContain("min read");
    expect(screen.queryByRole("button", { name: "Share" })).toBeNull();
  });

  it("updates the counts as the document changes", async () => {
    render(SimpleDocumentEditor, { initialContent: "<p>one two</p>" });
    const editor = await getEditor();
    await waitFor(() => {
      expect(footer()).toContain("2 words");
    });
    expect(footer()).toContain("7 characters");
    await run(() => editor.chain().focus("end").insertContent(" three").run());
    expect(footer()).toContain("3 words");
  });

  it("reflects the selection in the toolbar state", async () => {
    render(SimpleDocumentEditor, {
      initialContent:
        "<h2>Title</h2><ul><li><p>a</p></li><li><p>b</p></li></ul>",
    });
    const editor = await getEditor();
    await run(() => editor.commands.setTextSelection(2));
    expect(readState(editor).heading).toBe("2");
    expect(screen.getByRole("button", { name: /Heading 2/ })).toBeTruthy();
    let second = 0;
    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === "b") {
        second = pos;
      }
    });
    await run(() => editor.commands.setTextSelection(second));
    expect(readState(editor).canIndent).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Indent" }).hasAttribute("disabled")
    ).toBeFalsy();
  });

  it("edits the title and calls onTitleChange", async () => {
    const onTitleChange = vi.fn<(title: string) => void>();
    render(SimpleDocumentEditor, { initialTitle: "Spec", onTitleChange });
    await getEditor();
    const input = screen.getByRole("textbox", { name: "Document title" });
    await fireEvent.input(input, { target: { value: "Roadmap" } });
    expect(onTitleChange).toHaveBeenCalledWith("Roadmap");
    expect(
      screen.getByRole("navigation", { name: "Breadcrumb" }).textContent
    ).toContain("Roadmap");
  });

  it("shows Share when onShare is set, and reports edits", async () => {
    const onShare = vi.fn<() => void>();
    const onChange = vi.fn<(content: JSONContent) => void>();
    render(SimpleDocumentEditor, { onChange, onShare, path: ["Docs"] });
    const editor = await getEditor();
    await fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(onShare).toHaveBeenCalledExactlyOnceWith(expect.anything());
    await run(() => editor.commands.insertContent("x"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ type: "doc" })
    );
  });

  it("makes initials from names", () => {
    expect(initials("Ava Thompson")).toBe("AT");
    expect(initials("cher")).toBe("C");
  });
});
