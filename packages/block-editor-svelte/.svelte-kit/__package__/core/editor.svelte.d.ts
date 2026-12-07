import { Editor } from "@tiptap/core";
import type { EditorOptions } from "@tiptap/core";
import type { Plugin, PluginKey } from "@tiptap/pm/state";
export interface EditorRef {
    /** The editor, or `null` until the component has mounted in the browser. */
    readonly current: Editor | null;
}
/**
 * Creates a Tiptap editor for a component and destroys it with the component.
 * The editor starts unmounted; `RichTextEditor.Content` mounts its view.
 * Call it during component initialisation, like `useEditor` in React.
 */
export declare const createEditor: (options?: Partial<Omit<EditorOptions, "element">>) => EditorRef;
export interface EditorStateRef<T> {
    readonly current: T;
}
/**
 * Selects a value from the editor and keeps it up to date on every
 * transaction, like `useEditorState` from `@tiptap/react`. The selector gets
 * `null` while there is no editor or it has been destroyed.
 */
export declare const useEditorState: <T>(getEditor: () => Editor | null, selector: (editor: Editor | null) => T) => EditorStateRef<T>;
/**
 * The editor while its view is mounted, otherwise `null`. Components that
 * register ProseMirror plugins (menus, drag handles) wait for this, so they
 * work wherever they sit relative to `Content`.
 */
export declare const useMountedEditor: (getEditor: () => Editor | null) => EditorStateRef<Editor | null>;
/**
 * Registers `plugin`, replacing a plugin left under the same key. The view can
 * be unmounted before a menu's cleanup runs, and `unregisterPlugin` does
 * nothing then, so a remount would otherwise add the key twice.
 */
export declare const registerPlugin: (editor: Editor, plugin: Plugin, key: PluginKey) => void;
