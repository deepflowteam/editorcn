import type { Editor } from "@tiptap/core";
interface TextSelectorResult {
    isBold: boolean;
    isItalic: boolean;
    isUnderline: boolean;
    isStrike: boolean;
    isCode: boolean;
}
export declare const getTextItems: (editor: Editor) => {
    command: (e: Editor) => boolean;
    icon: import("..").IconComponent;
    isActive: (s: TextSelectorResult) => boolean;
    mark: string;
}[];
type $$ComponentProps = {
    editor: Editor;
};
declare const TextButtons: import("svelte").Component<$$ComponentProps, {}, "">;
type TextButtons = ReturnType<typeof TextButtons>;
export default TextButtons;
