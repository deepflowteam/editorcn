// Svelte components that Tiptap renders outside the component tree (node
// views, suggestion menus) are mounted with `mount()`, which starts without
// context. The editor's `Content` component records its contexts here, per
// editor, so those components can read `ToolbarProvider` and friends.
//
// The registry is shared through a global symbol, so every editorcn Svelte
// package (editor, block editor, extensions) reads and writes the same one
// without importing each other.
const registryKey = Symbol.for("editorcn.svelte.editor-contexts");
const registry = () => {
    const scope = globalThis;
    scope[registryKey] ??= new WeakMap();
    return scope[registryKey];
};
export const rememberEditorContexts = (editor, contexts) => {
    registry().set(editor, contexts);
    return () => {
        if (registry().get(editor) === contexts) {
            registry().delete(editor);
        }
    };
};
export const editorContexts = (editor) => new Map(registry().get(editor));
