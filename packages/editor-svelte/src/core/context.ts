import type { Editor } from "@tiptap/core";
import { getContext, hasContext, setContext } from "svelte";

import type { RichTextEditorIcons } from "../icons/icon-types";
import type { TooltipTether } from "../primitives/tooltip";
import type { RichTextEditorLabels } from "./labels";
import type { RichTextEditorPreset, RichTextEditorVariant } from "./types";

// Getters, so components that read the context stay reactive to the root's
// props.
export interface RichTextEditorContextValue {
  readonly editor: Editor | null;
  readonly labels: RichTextEditorLabels;
  readonly icons: RichTextEditorIcons;
  readonly variant: RichTextEditorVariant;
  readonly preset: RichTextEditorPreset;
  readonly editable: boolean;
  readonly tooltip: TooltipTether;
}

const key = Symbol("editorcn.rich-text-editor");

export const setRichTextEditorContext = (value: RichTextEditorContextValue) =>
  setContext(key, value);

export const getRichTextEditorContext = (): RichTextEditorContextValue => {
  if (!hasContext(key)) {
    throw new Error(
      "getRichTextEditorContext must be used within RichTextEditor.Root"
    );
  }
  return getContext<RichTextEditorContextValue>(key);
};

export const findRichTextEditorContext = ():
  | RichTextEditorContextValue
  | undefined =>
  hasContext(key) ? getContext<RichTextEditorContextValue>(key) : undefined;
