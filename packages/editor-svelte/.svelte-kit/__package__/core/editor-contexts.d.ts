import type { Editor } from "@tiptap/core";
export declare const rememberEditorContexts: (editor: Editor, contexts: Map<unknown, unknown>) => () => void;
export declare const editorContexts: (editor: Editor) => Map<unknown, unknown>;
