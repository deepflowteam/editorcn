import { getContext, hasContext } from "svelte";

export interface NodeViewContextValue {
  /** Starts a drag of the node from a `[data-drag-handle]` element. */
  onDragStart: (event: DragEvent) => void;
}

export const nodeViewContextKey = Symbol("editorcn.editor.node-view");

export const getNodeViewContext = (): NodeViewContextValue => {
  if (!hasContext(nodeViewContextKey)) {
    throw new Error(
      "NodeViewWrapper must be used inside a node view rendered by SvelteNodeViewRenderer"
    );
  }
  return getContext<NodeViewContextValue>(nodeViewContextKey);
};
