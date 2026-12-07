import { getContext, hasContext, setContext } from "svelte";
const key = Symbol("editorcn.block-editor");
export const setBlockEditorContext = (value) => setContext(key, value);
export const getBlockEditorContext = () => {
    if (!hasContext(key)) {
        throw new Error("BlockEditor components must be used within <BlockEditor.Root>");
    }
    return getContext(key);
};
export const findBlockEditorContext = () => hasContext(key) ? getContext(key) : undefined;
