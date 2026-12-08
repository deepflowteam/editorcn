import type { Editor } from "@tiptap/core";
import { untrack } from "svelte";

export const shallowEqual = <T extends Record<string, unknown>>(
  a: T,
  b: T
): boolean => {
  if (a === b) {
    return true;
  }
  if (!a || !b) {
    return false;
  }
  const ak = Object.keys(a);
  const bk = Object.keys(b);
  if (ak.length !== bk.length) {
    return false;
  }
  return ak.every((k) => a[k] === b[k]);
};

// Tiptap clears the schema when an editor is destroyed. (`isDestroyed` is no
// help: it is also true before the view is mounted.)
const isUsable = (editor: Editor | null | undefined): editor is Editor =>
  Boolean(editor?.schema);

/**
 * Re-runs on every editor event that can change what a selector reads.
 * Editor events fire synchronously inside whatever triggered them, often
 * another effect, so the counter is bumped untracked.
 */
const useEditorVersion = (getEditor: () => Editor | null | undefined) => {
  let version = $state(0);
  $effect(() => {
    const editor = getEditor();
    if (!editor) {
      return;
    }
    const bump = () => {
      untrack(() => {
        version += 1;
      });
    };
    const events = [
      "transaction",
      "selectionUpdate",
      "update",
      "mount",
      "unmount",
      "create",
    ] as const;
    for (const event of events) {
      editor.on(event, bump);
    }
    return () => {
      for (const event of events) {
        editor.off(event, bump);
      }
    };
  });
  return {
    get current() {
      return version;
    },
  };
};

/**
 * Selects a value from the editor and keeps it current, like the React
 * package's `useEditorState`. `current` is `undefined` without an editor.
 */
export const useEditorState = <T>(
  getEditor: () => Editor | null | undefined,
  selector: (editor: Editor) => T
): { readonly current: T | undefined } => {
  const version = useEditorVersion(getEditor);
  const value = $derived.by(() => {
    void version.current;
    const editor = getEditor();
    return isUsable(editor) ? selector(editor) : undefined;
  });
  return {
    get current() {
      return value;
    },
  };
};

/**
 * Whether the editor is editable, kept current. Like the React `useEditable`,
 * it also watches the view's `contenteditable`, which `setEditable` and
 * collaboration tools can change without a transaction.
 */
export const useEditable = (
  getEditor: () => Editor | null | undefined
): { readonly current: boolean } => {
  const version = useEditorVersion(getEditor);
  let mutations = $state(0);

  $effect(() => {
    const editor = getEditor();
    void version.current;
    const dom =
      isUsable(editor) && editor.isInitialized ? editor.view.dom : null;
    if (!dom) {
      return;
    }
    const observer = new MutationObserver(() => {
      untrack(() => {
        mutations += 1;
      });
    });
    observer.observe(dom, {
      attributeFilter: ["contenteditable"],
      attributes: true,
    });
    return () => observer.disconnect();
  });

  const editable = $derived.by(() => {
    void version.current;
    void mutations;
    const editor = getEditor();
    return isUsable(editor) && !editor.isDestroyed && editor.isEditable;
  });

  return {
    get current() {
      return editable;
    },
  };
};
