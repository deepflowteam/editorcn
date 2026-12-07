import { getContext, hasContext, setContext } from "svelte";
const key = Symbol("editorcn.rich-text-editor");
export const setRichTextEditorContext = (value) => setContext(key, value);
export const getRichTextEditorContext = () => {
    if (!hasContext(key)) {
        throw new Error("getRichTextEditorContext must be used within RichTextEditor.Root");
    }
    return getContext(key);
};
export const findRichTextEditorContext = () => hasContext(key) ? getContext(key) : undefined;
