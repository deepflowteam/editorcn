import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/svelte";
import type { JSONContent } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RichTextField } from "../rich-text-field";
import { EMPTY_DOC, isSameContent } from "../rich-text-field/utils";
import { created, getEditor, run } from "./helpers";

const doc = (text: string): JSONContent => ({
  content: [{ content: [{ text, type: "text" }], type: "paragraph" }],
  type: "doc",
});

describe("rich-text-field template", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the label, description, toolbar and counter", async () => {
    render(RichTextField, {
      description: "Shown on the product page.",
      label: "Description",
      maxLength: 280,
      value: doc("Hello"),
    });
    const editor = await getEditor();
    await created(editor);
    expect(screen.getByText("Description")).toBeTruthy();
    expect(screen.getByText("Shown on the product page.")).toBeTruthy();
    expect(screen.getByText("5 / 280")).toBeTruthy();
    for (const label of [
      "Bold",
      "Italic",
      "Link",
      "Bullet list",
      "Ordered list",
    ]) {
      expect(screen.getByRole("button", { name: label })).toBeTruthy();
    }
    expect(editor.getText()).toBe("Hello");
  });

  it("labels the editor for assistive technology", async () => {
    render(RichTextField, {
      description: "Help",
      error: "Required",
      id: "bio",
      label: "Bio",
      maxLength: 10,
    });
    const editor = await getEditor();
    const { dom } = editor.view;
    expect(dom.id).toBe("bio");
    expect(dom.getAttribute("role")).toBe("textbox");
    expect(dom.getAttribute("aria-labelledby")).toBe("bio-label");
    expect(dom.getAttribute("aria-invalid")).toBe("true");
    expect(dom.getAttribute("aria-describedby")).toBe(
      "bio-description bio-error bio-count"
    );
    expect(screen.getByRole("alert").textContent).toContain("Required");
  });

  it("reports edits through onChange and the counter", async () => {
    const onChange = vi.fn<(value: JSONContent) => void>();
    render(RichTextField, { label: "Notes", maxLength: 20, onChange });
    const editor = await getEditor();
    await run(() => editor.commands.insertContent("Hi there"));
    expect(onChange).toHaveBeenLastCalledWith(doc("Hi there"));
    expect(screen.getByText("8 / 20")).toBeTruthy();
  });

  it("follows a controlled value", async () => {
    const view = render(RichTextField, { label: "Notes", value: doc("One") });
    const editor = await getEditor();
    await view.rerender({ label: "Notes", value: doc("Two") });
    expect(editor.getText()).toBe("Two");
  });

  it("accepts outside content over the limit", async () => {
    const view = render(RichTextField, {
      label: "Notes",
      maxLength: 3,
      value: doc("ok"),
    });
    const editor = await getEditor();
    await view.rerender({
      label: "Notes",
      maxLength: 3,
      value: doc("too long"),
    });
    expect(editor.getText()).toBe("too long");
    const counter = screen.getByText("8 / 3");
    expect(counter.className).toContain("text-destructive");
  });

  it("is read-only while disabled", async () => {
    render(RichTextField, { disabled: true, label: "Notes" });
    const editor = await getEditor();
    await created(editor);
    expect(editor.isEditable).toBeFalsy();
    expect(
      document.querySelector("fieldset")?.hasAttribute("disabled")
    ).toBeTruthy();
  });

  it("focuses the editor when the label is clicked", async () => {
    render(RichTextField, { label: "Notes" });
    const editor = await getEditor();
    await fireEvent.click(screen.getByText("Notes"));
    await waitFor(() => {
      expect(document.activeElement).toBe(editor.view.dom);
    });
  });

  it("compares content structurally", () => {
    expect(isSameContent(EMPTY_DOC, { ...EMPTY_DOC })).toBeTruthy();
    expect(isSameContent(EMPTY_DOC, doc("x"))).toBeFalsy();
  });
});
