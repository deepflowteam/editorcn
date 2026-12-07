import type { Editor } from "@tiptap/core";
import type { Snippet } from "svelte";
import type { BlockEditorIcons } from "../icons/icon-types";
export interface BlockEditorLabels {
    paragraphLabel?: string;
    headingLabel?: string;
    bulletListLabel?: string;
    orderedListLabel?: string;
    taskListLabel?: string;
    blockquoteLabel?: string;
    codeBlockLabel?: string;
    dividerLabel?: string;
}
export type BlockEditorPreset = "document" | "block" | (string & Record<never, never>);
export interface BlockEditorProps {
    editor: Editor | null;
    children?: Snippet;
    class?: string;
    labels?: Partial<BlockEditorLabels>;
    icons?: Partial<BlockEditorIcons>;
    preset?: BlockEditorPreset;
}
export interface BlockEditorContextValue {
    readonly editor: Editor | null;
    readonly labels: BlockEditorLabels;
    readonly icons: BlockEditorIcons;
    readonly preset: BlockEditorPreset;
}
