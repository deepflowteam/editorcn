import type { Editor } from "@tiptap/core";
import type { RichTextEditorIcons } from "../icons/icon-types";
import type { TooltipTether } from "../primitives/tooltip";
import type { RichTextEditorLabels } from "./labels";
import type { RichTextEditorPreset, RichTextEditorVariant } from "./types";
export interface RichTextEditorContextValue {
    readonly editor: Editor | null;
    readonly labels: RichTextEditorLabels;
    readonly icons: RichTextEditorIcons;
    readonly variant: RichTextEditorVariant;
    readonly preset: RichTextEditorPreset;
    readonly editable: boolean;
    readonly tooltip: TooltipTether;
}
export declare const setRichTextEditorContext: (value: RichTextEditorContextValue) => RichTextEditorContextValue;
export declare const getRichTextEditorContext: () => RichTextEditorContextValue;
export declare const findRichTextEditorContext: () => RichTextEditorContextValue | undefined;
