import type { Editor } from "@tiptap/core";
import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import type { RichTextEditorIcons } from "../icons/icon-types";
import type { RichTextEditorLabels } from "./labels";
export type RichTextEditorVariant = "default" | "subtle" | "compact";
export type RichTextEditorPreset = "document" | "block" | (string & Record<never, never>);
export interface RichTextEditorProps {
    editor: Editor | null;
    children?: Snippet;
    class?: string;
    labels?: Partial<RichTextEditorLabels>;
    icons?: Partial<RichTextEditorIcons>;
    variant?: RichTextEditorVariant;
    preset?: RichTextEditorPreset;
    editable?: boolean;
}
export interface RichTextEditorToolbarProps {
    children?: Snippet;
    class?: string;
    sticky?: boolean;
    stickyOffset?: number | string;
}
export interface RichTextEditorContentProps {
    children?: Snippet;
    class?: string;
}
export interface RichTextEditorControlsGroupProps {
    children?: Snippet;
    class?: string;
}
export interface RichTextEditorControlProps extends HTMLButtonAttributes {
    active?: boolean;
    interactive?: boolean;
    ref?: HTMLButtonElement | null;
}
export interface WordCountInfo {
    words: number;
    characters: number;
}
export interface RichTextEditorFooterProps {
    children?: Snippet;
    class?: string;
    sticky?: boolean;
    stickyOffset?: number | string;
    showWordCount?: boolean;
    wordCountClass?: string;
    wordCountFormatter?: (info: WordCountInfo) => string;
}
