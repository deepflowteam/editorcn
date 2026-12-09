import type { Editor } from "@tiptap/core";
import type { Snippet } from "svelte";

import type { BlockEditorIcons } from "../icons/icon-types";

export interface BlockEditorLabels {
  paragraphLabel?: string;
  headingLabel?: string;
  bulletListLabel?: string;
  orderedListLabel?: string;
  taskListLabel?: string;
  blockquoteLabel?: string;
  codeBlockLabel?: string;
  dividerLabel?: string;
}

export type BlockEditorPreset =
  | "document"
  | "block"
  | (string & Record<never, never>);

export interface BlockEditorProps {
  editor: Editor | null;
  /** Rendered first in the bubble menu and the mobile bottom bar. */
  bubbleMenuItems?: Snippet;
  children?: Snippet;
  class?: string;
  labels?: Partial<BlockEditorLabels>;
  icons?: Partial<BlockEditorIcons>;
  preset?: BlockEditorPreset;
}

// Getters, so components that read the context stay reactive to the root's
// props.
export interface BlockEditorContextValue {
  readonly editor: Editor | null;
  readonly bubbleMenuItems?: Snippet;
  readonly labels: BlockEditorLabels;
  readonly icons: BlockEditorIcons;
  readonly preset: BlockEditorPreset;
}
