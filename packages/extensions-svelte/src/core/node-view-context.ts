import { getContext, hasContext } from "svelte";
import type { Attachment } from "svelte/attachments";

export interface NodeViewContextValue {
  /** Starts a drag of the node from a `[data-drag-handle]` element. */
  onDragStart: (event: DragEvent) => void;
  /** Moves the node view's content element (ProseMirror's `contentDOM`) in. */
  content: Attachment<HTMLElement>;
}

export const nodeViewContextKey = Symbol("editorcn.node-view");

export const getNodeViewContext = (): NodeViewContextValue => {
  if (!hasContext(nodeViewContextKey)) {
    throw new Error(
      "NodeViewWrapper and NodeViewContent must be used inside a node view rendered by SvelteNodeViewRenderer"
    );
  }
  return getContext<NodeViewContextValue>(nodeViewContextKey);
};
