import { isNodeViewSelected, NodeView } from "@tiptap/core";
import type {
  DecorationWithType,
  Editor,
  NodeViewRenderer,
  NodeViewRendererOptions,
  NodeViewRendererProps,
} from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import type { Decoration, DecorationSource } from "@tiptap/pm/view";
import { mount, unmount } from "svelte";
import type { Component } from "svelte";

import { editorContexts } from "./editor-contexts";
import { nodeViewContextKey } from "./node-view-context";
import type { NodeViewContextValue } from "./node-view-context";

// A trimmed copy of `SvelteNodeViewRenderer` from `@editorcn/extensions-svelte`
// (that package is not a dependency: the registry ships this folder on its
// own). It renders leaf nodes only, which is all the embeds need: there is no
// `NodeViewContent` and no `contentDOM`.

/** The props a node view component receives, like `ReactNodeViewProps`. */
export interface SvelteNodeViewProps {
  editor: Editor;
  node: ProseMirrorNode;
  decorations: readonly DecorationWithType[];
  innerDecorations: DecorationSource;
  view: NodeViewRendererProps["view"];
  selected: boolean;
  extension: NodeViewRendererProps["extension"];
  HTMLAttributes: Record<string, unknown>;
  getPos: () => number | undefined;
  updateAttributes: (attributes: Record<string, unknown>) => void;
  deleteNode: () => void;
}

export interface SvelteNodeViewRendererOptions extends NodeViewRendererOptions {
  as?: string;
  className?: string;
}

// Node view props live in `$state.raw`, so the component re-renders when a
// prop is replaced but Tiptap objects (editor, node) are never proxied.
const createPropsStore = (initial: SvelteNodeViewProps) => {
  let props = $state.raw(initial);
  const read = (key: keyof SvelteNodeViewProps) => () => props[key];
  const view = {} as SvelteNodeViewProps;
  for (const key of Object.keys(initial) as (keyof SvelteNodeViewProps)[]) {
    Object.defineProperty(view, key, { enumerable: true, get: read(key) });
  }
  return {
    get current() {
      return props;
    },
    update(next: Partial<SvelteNodeViewProps>) {
      props = { ...props, ...next };
    },
    view,
  };
};

/**
 * Renders a Tiptap leaf node with a Svelte component, the counterpart of
 * `ReactNodeView`. The component renders `NodeViewWrapper` at its root. The
 * DOM matches the React version's, so the same CSS applies.
 *
 * Fields are `declare`d, not initialised: Tiptap's `NodeView` constructor
 * calls `mount()` before subclass field initialisers would run.
 */
export class SvelteNodeView extends NodeView<
  Component<SvelteNodeViewProps>,
  Editor,
  SvelteNodeViewRendererOptions
> {
  declare element: HTMLElement;
  declare private store: ReturnType<typeof createPropsStore>;
  declare private instance: Record<string, unknown>;
  declare private selectionRafId: number | null;
  declare private currentPos: number | undefined;

  override mount() {
    this.selectionRafId = null;
    this.handleSelectionUpdate = this.handleSelectionUpdate.bind(this);

    const tag = this.options.as ?? (this.node.isInline ? "span" : "div");
    this.element = document.createElement(tag);
    const className = `node-${this.node.type.name} ${this.options.className ?? ""}`;
    this.element.classList.add(...className.trim().split(/\s+/));

    this.store = createPropsStore({
      HTMLAttributes: this.HTMLAttributes,
      decorations: this.decorations as DecorationWithType[],
      deleteNode: () => this.deleteNode(),
      editor: this.editor,
      extension: this.extension,
      getPos: () => this.getPos(),
      innerDecorations: this.innerDecorations,
      node: this.node,
      selected: false,
      updateAttributes: (attributes = {}) => this.updateAttributes(attributes),
      view: this.view,
    });

    const nodeView: NodeViewContextValue = {
      onDragStart: (event) => this.onDragStart(event),
    };

    const context = editorContexts(this.editor);
    context.set(nodeViewContextKey, nodeView);

    this.instance = mount(this.component, {
      context,
      props: this.store.view,
      target: this.element,
    });

    this.editor.on("selectionUpdate", this.handleSelectionUpdate);
    this.currentPos = this.getPos();
  }

  override get dom() {
    return this.element;
  }

  // Leaf nodes only: ProseMirror manages no content inside.
  // oxlint-disable-next-line class-methods-use-this
  override get contentDOM() {
    return null;
  }

  private handleSelectionUpdate() {
    if (this.selectionRafId) {
      cancelAnimationFrame(this.selectionRafId);
    }
    this.selectionRafId = requestAnimationFrame(() => {
      this.selectionRafId = null;
      // getPos() is undefined while the node view is mid-update.
      const pos = this.getPos() ?? this.currentPos;
      if (typeof pos !== "number") {
        return;
      }
      const selected = isNodeViewSelected({
        nodeSize: this.node.nodeSize,
        pos,
        selectedOnTextSelection: this.options.selectedOnTextSelection,
        selection: this.editor.state.selection,
      });
      if (selected && !this.store.current.selected) {
        this.selectNode();
      } else if (!selected && this.store.current.selected) {
        this.deselectNode();
      }
    });
  }

  update(
    node: ProseMirrorNode,
    decorations: readonly Decoration[],
    innerDecorations: DecorationSource
  ): boolean {
    if (node.type !== this.node.type) {
      return false;
    }

    // Same node: only decorations may have changed. Skip re-rendering.
    if (node === this.node) {
      this.decorations = decorations as DecorationWithType[];
      this.innerDecorations = innerDecorations;
      return true;
    }

    this.node = node;
    this.decorations = decorations as DecorationWithType[];
    this.innerDecorations = innerDecorations;
    this.currentPos = this.getPos();
    this.store.update({
      decorations: decorations as DecorationWithType[],
      extension: this.extension,
      innerDecorations,
      node,
    });
    return true;
  }

  selectNode() {
    this.store.update({ selected: true });
    this.element.classList.add("ProseMirror-selectednode");
  }

  deselectNode() {
    this.store.update({ selected: false });
    this.element.classList.remove("ProseMirror-selectednode");
  }

  destroy() {
    void unmount(this.instance);
    this.editor.off("selectionUpdate", this.handleSelectionUpdate);
    if (this.selectionRafId) {
      cancelAnimationFrame(this.selectionRafId);
      this.selectionRafId = null;
    }
  }
}

/** Renders a node with a Svelte component, like `ReactNodeViewRenderer`. */
export const SvelteNodeViewRenderer =
  (
    component: Component<SvelteNodeViewProps>,
    options?: Partial<SvelteNodeViewRendererOptions>
  ): NodeViewRenderer =>
  (props) =>
    new SvelteNodeView(component, props, options);
