import type { Editor, Extensions } from "@tiptap/core";
import type { RichTextEditorLabels } from "../core/labels";
import type { RichTextEditorVariant } from "../core/types";
import type { RichTextEditorIcons } from "../icons/icon-types";
type $$ComponentProps = {
    content?: string;
    extensions?: Extensions;
    editable?: boolean;
    labels?: Partial<RichTextEditorLabels>;
    icons?: Partial<RichTextEditorIcons>;
    variant?: RichTextEditorVariant;
    showWordCount?: boolean;
};
declare const EditorHarness: import("svelte").Component<$$ComponentProps, {
    getEditor: () => Editor | null;
}, "">;
type EditorHarness = ReturnType<typeof EditorHarness>;
export default EditorHarness;
