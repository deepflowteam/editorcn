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
export { createEditor, useEditorState } from "./core/editor.svelte";
export { getBlockEditorContext } from "./core/context";
export { SlashCommand, getSlashCommandSuggestion, defaultSlashCommandItems, } from "./extensions";
export { DEFAULT_BLOCK_EDITOR_LABELS } from "./core/labels";
export { DEFAULT_ICONS } from "./icons/icons";
