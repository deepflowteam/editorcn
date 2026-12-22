import { cleanup, render, screen, waitFor } from "@testing-library/svelte";
import type { JSONContent } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FullEditor } from "../full-editor";
import { getEditor, run } from "./helpers";

describe("full-editor template", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the full toolbar, including embeds and extension toolbars", async () => {
    render(FullEditor, { content: "<p>Hello world</p>" });
    await getEditor();
    for (const label of [
      "Bold",
      "Heading 6",
      "Align justify",
      "Remove link",
      "Superscript",
      "Code block",
      "Embed YouTube video",
      "Embed Tweet",
      "Callout",
      "Embed",
      "Insert table",
      "Markdown",
      "Undo",
      "Redo",
    ]) {
      expect(screen.getByRole("button", { name: label })).toBeTruthy();
    }
  });

  it("shows the word count footer", async () => {
    render(FullEditor, { content: "<p>Hello brave new world</p>" });
    await getEditor();
    await waitFor(() => {
      expect(document.body.textContent).toMatch(/4\s*words/);
    });
  });

  it("registers the embed and character count extensions", async () => {
    render(FullEditor, { content: "<p>Hi</p>" });
    const editor = await getEditor();
    expect(
      editor.extensionManager.extensions.map((extension) => extension.name)
    ).toStrictEqual(
      expect.arrayContaining([
        "youtube",
        "twitter",
        "characterCount",
        "callout",
        "embed",
        "table",
        "mention",
      ])
    );
  });

  it("reports changes as JSON", async () => {
    const onChange = vi.fn<(content: JSONContent) => void>();
    render(FullEditor, { content: "<p>Hi</p>", onChange });
    const editor = await getEditor();
    await run(() => editor.commands.insertContent("!"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ type: "doc" })
    );
  });
});
