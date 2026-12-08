import { Editor } from "@tiptap/core";
import type { EditorOptions } from "@tiptap/core";
import type { Plugin, PluginKey } from "@tiptap/pm/state";
import { onMount, untrack } from "svelte";

export interface EditorRef {
  /** The editor, or `null` until the component has mounted in the browser. */
  readonly current: Editor | null;
}

/**
 * Creates a Tiptap editor for a component and destroys it with the component.
 * The editor starts unmounted; `RichTextEditor.Content` mounts its view.
 * Call it during component initialisation, like `useEditor` in React.
 */
export const createEditor = (
  options: Partial<Omit<EditorOptions, "element">> = {}
): EditorRef => {
  let editor = $state.raw<Editor | null>(null);

  onMount(() => {
    const instance = new Editor({ ...options, element: null });
    editor = instance;
    return () => {
      editor = null;
      instance.destroy();
    };
  });

  return {
    get current() {
      return editor;
    },
  };
};

export interface EditorStateRef<T> {
  readonly current: T;
}

/**
 * Selects a value from the editor and keeps it up to date on every
 * transaction, like `useEditorState` from `@tiptap/react`. The selector gets
 * `null` while there is no editor or it has been destroyed.
 */
export const useEditorState = <T>(
  getEditor: () => Editor | null,
  selector: (editor: Editor | null) => T
): EditorStateRef<T> => {
  let version = $state(0);

  $effect(() => {
    const editor = getEditor();
    if (!editor) {
      return;
    }
    // Editor events fire synchronously inside whatever triggered them: often
    // another effect (mounting the view, for one), or a block tearing down a
    // focused editor, which blurs it. Writing inside `untrack` keeps such an
    // effect from depending on `version`, which would make it re-run forever,
    // and lets the write happen while a block is updating.
    const update = () => {
      untrack(() => {
        version += 1;
      });
    };
    // `update` covers `setEditable`. `mount`/`unmount` matter too: an editor
    // reports itself destroyed until its view is mounted.
    const events = [
      "transaction",
      "update",
      "mount",
      "unmount",
      "create",
    ] as const;
    for (const event of events) {
      editor.on(event, update);
    }
    return () => {
      for (const event of events) {
        editor.off(event, update);
      }
    };
  });

  const value = $derived.by(() => {
    // Read so the value recomputes after each transaction.
    void version;
    const editor = getEditor();
    return selector(editor && !editor.isDestroyed ? editor : null);
  });

  return {
    get current() {
      return value;
    },
  };
};

/**
 * The editor while its view is mounted, otherwise `null`. Components that
 * register ProseMirror plugins (menus, drag handles) wait for this, so they
 * work wherever they sit relative to `Content`.
 */
export const useMountedEditor = (
  getEditor: () => Editor | null
): EditorStateRef<Editor | null> =>
  useEditorState(getEditor, (editor) => editor);

/**
 * Registers `plugin`, replacing a plugin left under the same key. The view can
 * be unmounted before a menu's cleanup runs, and `unregisterPlugin` does
 * nothing then, so a remount would otherwise add the key twice.
 */
export const registerPlugin = (
  editor: Editor,
  plugin: Plugin,
  key: PluginKey
) => {
  editor.registerPlugin(plugin, (added, plugins) => [
    ...plugins.filter((existing) => existing.spec.key !== key),
    added,
  ]);
};
