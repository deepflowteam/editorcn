import type { Editor } from "@tiptap/core";
import { mount, unmount } from "svelte";

import { editorContexts } from "../core/editor-contexts";
import EmojiPickerMenu from "./picker-menu.svelte";

export const openEmojiPicker = (editor: Editor) => {
  const position = editor.state.selection.from;
  let element: HTMLElement | null = null;
  let component: ReturnType<typeof mount> | null = null;

  const close = () => {
    if (!(element && component)) {
      return;
    }
    editor.off("destroy", close);
    const target = element;
    void unmount(component);
    target.remove();
    element = null;
    component = null;
    if (!editor.isDestroyed) {
      editor.commands.focus();
    }
  };

  element = document.createElement("div");
  document.body.append(element);
  component = mount(EmojiPickerMenu, {
    context: editorContexts(editor),
    props: { editor, onClose: close, position },
    target: element,
  });
  editor.on("destroy", close);
};
