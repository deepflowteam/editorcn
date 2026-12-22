import { cleanup, render } from "@testing-library/svelte";
import type { JSONContent } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FullBlockEditor } from "../full-block-editor";
import { createSlashItems } from "../full-block-editor/slash-items";
import { getEditor, run } from "./helpers";

const CONTENT = `
<h1>Block Editor</h1>
<p>Mention <span data-type="mention" data-id="1" data-label="Ada Lovelace"></span>.</p>
<div data-type="callout" data-variant="info"><p>A callout</p></div>
<details data-type="details" open><summary>A toggle</summary><div data-type="detailsContent"><p>Hidden</p></div></details>
<ul data-type="taskList"><li data-type="taskItem" data-checked="true">Done</li></ul>
<table><tbody><tr><th><p>Name</p></th></tr><tr><td><p>Ada</p></td></tr></tbody></table>
`;

describe("full-block-editor template", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the content with every extension's node", async () => {
    render(FullBlockEditor, { class: "demo", content: CONTENT });
    const editor = await getEditor();
    const names = new Set<string>();
    editor.state.doc.descendants((node) => {
      names.add(node.type.name);
    });
    for (const name of [
      "heading",
      "mention",
      "callout",
      "details",
      "taskList",
      "table",
    ]) {
      expect(names.has(name)).toBeTruthy();
    }
    expect(
      document.querySelector(".relative.demo .block-editor")
    ).not.toBeNull();
    expect(
      editor.extensionManager.extensions.map((extension) => extension.name)
    ).toStrictEqual(
      expect.arrayContaining([
        "slashCommand",
        "embed",
        "markdown",
        "pasteCleanup",
        "mermaid",
        "imagePlaceholder",
        "link",
        "textAlign",
      ])
    );
  });

  it("reports changes as JSON", async () => {
    const onChange = vi.fn<(content: JSONContent) => void>();
    render(FullBlockEditor, { content: "<p>Hi</p>", onChange });
    const editor = await getEditor();
    await run(() => editor.commands.insertContent(" there"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ type: "doc" })
    );
    expect(JSON.stringify(onChange.mock.lastCall?.[0])).toContain("there");
  });

  it("builds the slash menu with the extension items", () => {
    const ids = createSlashItems("notes.md").map((item) => item.id);
    expect(ids).toStrictEqual(
      expect.arrayContaining([
        "image",
        "table",
        "callout",
        "embed",
        "toggle",
        "mermaid",
      ])
    );
    expect(new Set(ids).size).toBe(ids.length);
  });
});
