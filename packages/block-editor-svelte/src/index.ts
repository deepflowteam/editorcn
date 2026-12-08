import Root from "./block-editor.svelte";
import BottomBar from "./bottom-bar.svelte";
import BubbleMenu from "./bubble-menu/bubble-menu.svelte";
import Content from "./content.svelte";

/**
 * The block editor's parts, used as `<BlockEditor.Root>`,
 * `<BlockEditor.Content />` and so on. `Root` renders `Content` (drag handle,
 * bubble menu, editor and mobile bottom bar) when it has no children.
 */
export const BlockEditor = {
  BottomBar,
  BubbleMenu,
  Content,
  Root,
};

export type { BottomBarProps } from "./bottom-bar.svelte";
export type { BubbleMenuProps } from "./bubble-menu/bubble-menu.svelte";
export { createEditor, useEditorState } from "./core/editor.svelte";
export type { EditorRef, EditorStateRef } from "./core/editor.svelte";
export { getBlockEditorContext } from "./core/context";
export {
  SlashCommand,
  getSlashCommandSuggestion,
  defaultSlashCommandItems,
} from "./extensions";
export type { SlashCommandSuggestionItem, OnCommandSelect } from "./extensions";
export type {
  BlockEditorContextValue,
  BlockEditorLabels,
  BlockEditorPreset,
  BlockEditorProps,
} from "./core/types";
export { DEFAULT_BLOCK_EDITOR_LABELS } from "./core/labels";
export type { BlockEditorIcons, IconComponent } from "./icons/icon-types";
export { DEFAULT_ICONS } from "./icons/icons";
export { DEFAULT_LANGUAGE_ICONS } from "./icons/language-icons";
