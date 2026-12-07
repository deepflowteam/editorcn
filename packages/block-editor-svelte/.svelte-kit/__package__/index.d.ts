/**
 * The block editor's parts, used as `<BlockEditor.Root>`,
 * `<BlockEditor.Content />` and so on. `Root` renders `Content` (drag handle,
 * bubble menu, editor and mobile bottom bar) when it has no children.
 */
export declare const BlockEditor: {
    BottomBar: import("svelte").Component<import("./bottom-bar.svelte").BottomBarProps, {}, "">;
    BubbleMenu: import("svelte").Component<import(".").BubbleMenuProps, {}, "">;
    Content: import("svelte").Component<Record<string, never>, {}, "">;
    Root: import("svelte").Component<import(".").BlockEditorProps, {}, "">;
};
export type { BottomBarProps } from "./bottom-bar.svelte";
export type { BubbleMenuProps } from "./bubble-menu/bubble-menu.svelte";
export { createEditor, useEditorState } from "./core/editor.svelte";
export type { EditorRef, EditorStateRef } from "./core/editor.svelte";
export { getBlockEditorContext } from "./core/context";
export { SlashCommand, getSlashCommandSuggestion, defaultSlashCommandItems, } from "./extensions";
export type { SlashCommandSuggestionItem, OnCommandSelect } from "./extensions";
export type { BlockEditorContextValue, BlockEditorLabels, BlockEditorPreset, BlockEditorProps, } from "./core/types";
export { DEFAULT_BLOCK_EDITOR_LABELS } from "./core/labels";
export type { BlockEditorIcons, IconComponent } from "./icons/icon-types";
export { DEFAULT_ICONS } from "./icons/icons";
