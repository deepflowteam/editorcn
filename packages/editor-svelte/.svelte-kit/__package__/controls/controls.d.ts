import type { Editor } from "@tiptap/core";
import type { RichTextEditorLabels } from "../core/labels";
import type { ControlIconKey } from "../icons/icon-types";
type Attributes = Record<string, unknown> | string;
type IsActiveConfig = {
    name: string;
    attributes?: Attributes;
} | {
    attrs: Record<string, unknown>;
};
export interface ControlConfig {
    label: keyof RichTextEditorLabels;
    iconKey: ControlIconKey;
    isActive?: IsActiveConfig;
    isDisabled?: (editor: Editor) => boolean;
    operation: {
        name: string;
        attributes?: Attributes;
    };
}
export declare const isControlActive: (editor: Editor | null, { isActive }: ControlConfig) => boolean;
export declare const runControl: (editor: Editor | null, { operation }: ControlConfig) => void;
export declare const bold: ControlConfig;
export declare const italic: ControlConfig;
export declare const underline: ControlConfig;
export declare const strikethrough: ControlConfig;
export declare const clearFormatting: ControlConfig;
export declare const code: ControlConfig;
export declare const codeBlock: ControlConfig;
export declare const h1: ControlConfig;
export declare const h2: ControlConfig;
export declare const h3: ControlConfig;
export declare const h4: ControlConfig;
export declare const bulletList: ControlConfig;
export declare const orderedList: ControlConfig;
export declare const blockquote: ControlConfig;
export declare const hr: ControlConfig;
export declare const unlink: ControlConfig;
export declare const undo: ControlConfig;
export declare const redo: ControlConfig;
export declare const h5: ControlConfig;
export declare const h6: ControlConfig;
export declare const alignLeft: ControlConfig;
export declare const alignCenter: ControlConfig;
export declare const alignRight: ControlConfig;
export declare const alignJustify: ControlConfig;
export declare const highlight: ControlConfig;
export declare const subscript: ControlConfig;
export declare const superscript: ControlConfig;
export {};
