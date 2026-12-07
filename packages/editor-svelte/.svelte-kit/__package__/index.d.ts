/**
 * The editor's parts, used as `<RichTextEditor.Root>`,
 * `<RichTextEditor.Toolbar>`, `<RichTextEditor.Bold />` and so on.
 */
export declare const RichTextEditor: {
    AlignCenter: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    AlignJustify: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    AlignLeft: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    AlignRight: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Blockquote: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Bold: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    BubbleMenu: import("svelte").Component<import("./bubble-menu/bubble-menu.svelte").BubbleMenuProps, {}, "">;
    BulletList: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    ClearFormatting: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Code: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    CodeBlock: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Content: import("svelte").Component<import("./core/types").RichTextEditorContentProps, {}, "">;
    Control: import("svelte").Component<import("./core/types").RichTextEditorControlProps, {}, "ref">;
    ControlsGroup: import("svelte").Component<import("./core/types").RichTextEditorControlsGroupProps, {}, "">;
    Footer: import("svelte").Component<import(".").RichTextEditorFooterProps, {}, "">;
    H1: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    H2: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    H3: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    H4: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    H5: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    H6: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Highlight: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Hr: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Italic: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Link: import("svelte").Component<Record<string, never>, {}, "">;
    OrderedList: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Redo: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Root: import("svelte").Component<import(".").RichTextEditorProps, {}, "">;
    Strikethrough: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Subscript: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Superscript: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Toolbar: import("svelte").Component<import("./core/types").RichTextEditorToolbarProps, {}, "">;
    Underline: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Undo: import("svelte").Component<{
        class?: string;
    }, {}, "">;
    Unlink: import("svelte").Component<{
        class?: string;
    }, {}, "">;
};
export { createEditor, useEditorState } from "./core/editor.svelte";
export type { EditorRef, EditorStateRef } from "./core/editor.svelte";
export { getRichTextEditorContext, type RichTextEditorContextValue, } from "./core/context";
export type { RichTextEditorFooterProps, RichTextEditorPreset, RichTextEditorProps, RichTextEditorVariant, WordCountInfo, } from "./core/types";
export type { RichTextEditorLabels } from "./core/labels";
export { DEFAULT_LABELS } from "./core/labels";
export type { IconComponent, RichTextEditorIcons } from "./icons/icon-types";
export { DEFAULT_ICONS } from "./icons/icons";
export { Link } from "./extensions/link";
