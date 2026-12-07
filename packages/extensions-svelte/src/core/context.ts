import type { Editor } from "@tiptap/core";
import { getContext, hasContext, setContext } from "svelte";

import type { ExtensionLabels } from "./labels";
import { DEFAULT_EXTENSION_LABELS } from "./labels";

// Getters, so readers stay reactive to `ToolbarProvider`'s props.
export interface ToolbarContextValue {
  readonly editor: Editor | null;
  readonly labels: ExtensionLabels;
}

const key = Symbol("editorcn.extensions.toolbar");

const fallback: ToolbarContextValue = {
  editor: null,
  labels: DEFAULT_EXTENSION_LABELS,
};

export const setToolbarContext = (value: ToolbarContextValue) =>
  setContext(key, value);

/** The nearest `ToolbarProvider`, or the defaults without one (like React). */
export const useToolbar = (): ToolbarContextValue =>
  hasContext(key) ? getContext<ToolbarContextValue>(key) : fallback;

/**
 * The editor a toolbar component works on: its own `editor` prop, else the
 * provider's. Call during component initialisation, then read `.current`.
 */
export const useToolbarEditor = (
  getEditor: () => Editor | null | undefined
) => {
  const toolbar = useToolbar();
  return {
    get current(): Editor | null {
      return getEditor() ?? toolbar.editor ?? null;
    },
  };
};
