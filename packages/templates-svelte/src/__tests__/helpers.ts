import { act, waitFor } from "@testing-library/svelte";
import type { Editor } from "@tiptap/core";
import { expect } from "vitest";

type EditorElement = HTMLElement & { editor?: Editor };

/** Waits for the nth mounted editor view under `root` and returns its editor. */
export const getEditor = async (root: ParentNode = document, index = 0) => {
  let editor: Editor | undefined;
  await waitFor(() => {
    const views = root.querySelectorAll<EditorElement>(".ProseMirror");
    editor = views[index]?.editor;
    expect(editor).toBeDefined();
  });
  if (!editor) {
    throw new Error("editor was not mounted");
  }
  return editor;
};

/** Runs editor commands and lets Svelte flush the resulting state. */
export const run = (fn: () => unknown) =>
  act(() => {
    fn();
  });

/** Waits for Tiptap's `create` event, which fires in a timeout after mount. */
export const created = (editor: Editor) =>
  waitFor(() => {
    expect(editor.isInitialized).toBeTruthy();
  });
