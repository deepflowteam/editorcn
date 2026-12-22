import {
  getRenderedAttributes,
  isNodeViewSelected,
  NodeView,
} from "@tiptap/core";
import type {
  DecorationWithType,
  Editor,
  NodeViewRenderer,
  NodeViewRendererOptions,
  NodeViewRendererProps,
} from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import type {
  Decoration,
  DecorationSource,
  ViewMutationRecord,
} from "@tiptap/pm/view";
import { mount, unmount } from "svelte";
import type { Component } from "svelte";

import { captureDOMSelection } from "./capture-dom-selection";
import { editorContexts } from "./editor-contexts";
import { nodeViewContextKey } from "./node-view-context";
import type { NodeViewContextValue } from "./node-view-context";

const CONTENT = "[data-node-view-content-react]";
const BOUNDARY = `${CONTENT}, .react-renderer`;

const isContentSplit = (target: Node) =>
  target instanceof Element &&
  [...target.children].filter((child) => child.matches(CONTENT)).length > 1;

/**
 * An `ignoreMutation` option that skips DOM changes a block makes to its own
 * wrapper and controls, and reads only edits to its content. Without it a
 * phone keyboard can make ProseMirror re-create the block in a loop.
 */
export const ignoreWrapperMutation = ({
  mutation,
}: {
  mutation: ViewMutationRecord;
}) => {
  if (mutation.type === "selection") {
    return false;
  }
  const { target } = mutation;
  const element = target instanceof Element ? target : target.parentElement;
  const boundary = element?.closest(BOUNDARY);
  if (boundary?.matches(CONTENT)) {
    return mutation.type === "attributes" && boundary === target;
  }
  return !(mutation.type === "childList" && isContentSplit(target));
};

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
  update:
    | ((props: {
        oldNode: ProseMirrorNode;
        oldDecorations: readonly Decoration[];
        oldInnerDecorations: DecorationSource;
        newNode: ProseMirrorNode;
        newDecorations: readonly Decoration[];
        innerDecorations: DecorationSource;
        updateProps: () => void;
      }) => boolean)
    | null;
  as?: string;
  className?: string;
  attrs?:
    | Record<string, string>
    | ((props: {
        node: ProseMirrorNode;
        HTMLAttributes: Record<string, unknown>;
      }) => Record<string, string>);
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
 * Renders a Tiptap node with a Svelte component, the counterpart of
 * `ReactNodeView`. The component renders `NodeViewWrapper` at its root and,
 * for nodes with content, a `NodeViewContent` where ProseMirror's editable
 * content goes. The DOM matches the React version's, so the same CSS applies.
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
  declare contentDOMElement: HTMLElement | null;
  declare private store: ReturnType<typeof createPropsStore>;
  declare private instance: Record<string, unknown>;
  declare private selectionRafId: number | null;
  declare private currentPos: number | undefined;

  override mount() {
    this.selectionRafId = null;
    this.handleSelectionUpdate = this.handleSelectionUpdate.bind(this);
    this.handlePositionUpdate = this.handlePositionUpdate.bind(this);

    const tag = this.options.as ?? (this.node.isInline ? "span" : "div");
    this.element = document.createElement(tag);
    // `react-renderer` as in `@tiptap/react`: the shared CSS and
    // `ignoreWrapperMutation` look for it.
    const className = `react-renderer node-${this.node.type.name} ${this.options.className ?? ""}`;
    this.element.classList.add(...className.trim().split(/\s+/));

    this.contentDOMElement = null;
    if (!this.node.isLeaf) {
      const contentTag =
        this.options.contentDOMElementTag ??
        (this.node.isInline ? "span" : "div");
      this.contentDOMElement = document.createElement(contentTag);
      // Same attribute as `@tiptap/react`, so the extensions' CSS (shared
      // with the React package) styles both.
      this.contentDOMElement.dataset.nodeViewContentReact = "";
      this.contentDOMElement.dataset.nodeViewWrapper = "";
      // whiteSpace is not inherited properly in Chrome and Safari.
      this.contentDOMElement.style.whiteSpace = "inherit";
      // ProseMirror maps the selection right away; `NodeViewContent` moves the
      // element into place once the component has rendered.
      this.element.append(this.contentDOMElement);
    }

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
      content: (element) => {
        const content = this.contentDOMElement;
        if (!content || element.firstChild === content) {
          return;
        }
        // The caret can already be inside here. Moving would lose it.
        const restoreSelection = captureDOMSelection(content);
        element.append(content);
        restoreSelection?.();
      },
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
    if (this.options.trackNodeViewPosition) {
      this.editor.on("update", this.handlePositionUpdate);
    }
    this.updateElementAttributes();
    this.currentPos = this.getPos();
  }

  override get dom() {
    return this.element;
  }

  override get contentDOM() {
    return this.node.isLeaf ? null : this.contentDOMElement;
  }

  private handlePositionUpdate() {
    const pos = this.getPos();
    if (typeof pos !== "number" || pos === this.currentPos) {
      return;
    }
    this.currentPos = pos;
    this.store.update({ getPos: () => this.getPos() });
    if (typeof this.options.attrs === "function") {
      this.updateElementAttributes();
    }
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
    const rerender = (props: Partial<SvelteNodeViewProps>) => {
      this.store.update(props);
      if (typeof this.options.attrs === "function") {
        this.updateElementAttributes();
      }
    };

    if (node.type !== this.node.type) {
      return false;
    }

    if (typeof this.options.update === "function") {
      const oldNode = this.node;
      const oldDecorations = this.decorations;
      const oldInnerDecorations = this.innerDecorations;
      this.node = node;
      this.decorations = decorations as DecorationWithType[];
      this.innerDecorations = innerDecorations;
      this.currentPos = this.getPos();
      return this.options.update({
        innerDecorations,
        newDecorations: decorations,
        newNode: node,
        oldDecorations,
        oldInnerDecorations,
        oldNode,
        updateProps: () =>
          rerender({
            decorations: decorations as DecorationWithType[],
            extension: this.extension,
            innerDecorations,
            node,
          }),
      });
    }

    // Same node: only decorations may have changed, which ProseMirror renders
    // on the content itself. Skip re-rendering the component.
    if (node === this.node) {
      this.decorations = decorations as DecorationWithType[];
      this.innerDecorations = innerDecorations;
      return true;
    }

    this.node = node;
    this.decorations = decorations as DecorationWithType[];
    this.innerDecorations = innerDecorations;
    this.currentPos = this.getPos();
    rerender({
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
    if (this.options.trackNodeViewPosition) {
      this.editor.off("update", this.handlePositionUpdate);
    }
    this.contentDOMElement = null;
    if (this.selectionRafId) {
      cancelAnimationFrame(this.selectionRafId);
      this.selectionRafId = null;
    }
  }

  private updateElementAttributes() {
    const { attrs } = this.options;
    if (!attrs) {
      return;
    }
    const values =
      typeof attrs === "function"
        ? attrs({
            HTMLAttributes: getRenderedAttributes(
              this.node,
              this.editor.extensionManager.attributes
            ),
            node: this.node,
          })
        : attrs;
    for (const [name, value] of Object.entries(values)) {
      this.element.setAttribute(name, value);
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
