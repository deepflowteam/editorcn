import { getContext, hasContext, setContext } from "svelte";

import type { BlockEditorContextValue } from "./types";

const key = Symbol("editorcn.block-editor");

export const setBlockEditorContext = (value: BlockEditorContextValue) =>
  setContext(key, value);

export const getBlockEditorContext = (): BlockEditorContextValue => {
  if (!hasContext(key)) {
    throw new Error(
      "BlockEditor components must be used within <BlockEditor.Root>"
    );
  }
  return getContext<BlockEditorContextValue>(key);
};

export const findBlockEditorContext = (): BlockEditorContextValue | undefined =>
  hasContext(key) ? getContext<BlockEditorContextValue>(key) : undefined;
