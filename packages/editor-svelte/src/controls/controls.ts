import type { ChainedCommands, Editor } from "@tiptap/core";

import type { RichTextEditorLabels } from "../core/labels";
import type { ControlIconKey } from "../icons/icon-types";

type Attributes = Record<string, unknown> | string;

type IsActiveConfig =
  | { name: string; attributes?: Attributes }
  | { attrs: Record<string, unknown> };

type ChainCommand = (attributes?: Attributes) => Pick<ChainedCommands, "run">;

interface HistoryCanCommands {
  redo: () => boolean;
  undo: () => boolean;
}

export interface ControlConfig {
  label: keyof RichTextEditorLabels;
  iconKey: ControlIconKey;
  isActive?: IsActiveConfig;
  isDisabled?: (editor: Editor) => boolean;
  operation: { name: string; attributes?: Attributes };
}

export const isControlActive = (
  editor: Editor | null,
  { isActive }: ControlConfig
): boolean => {
  if (!(editor && isActive)) {
    return false;
  }
  if ("attrs" in isActive) {
    return editor.isActive(isActive.attrs);
  }
  return editor.isActive(isActive.name, isActive.attributes as never);
};

export const runControl = (
  editor: Editor | null,
  { operation }: ControlConfig
) => {
  if (!editor || editor.isDestroyed) {
    return;
  }
  const commands = editor.chain().focus() as unknown as Record<
    string,
    ChainCommand
  >;
  commands[operation.name]?.(operation.attributes).run();
};

export const bold: ControlConfig = {
  iconKey: "boldControlIcon",
  isActive: { name: "bold" },
  label: "boldControlLabel",
  operation: { name: "toggleBold" },
};

export const italic: ControlConfig = {
  iconKey: "italicControlIcon",
  isActive: { name: "italic" },
  label: "italicControlLabel",
  operation: { name: "toggleItalic" },
};

export const underline: ControlConfig = {
  iconKey: "underlineControlIcon",
  isActive: { name: "underline" },
  label: "underlineControlLabel",
  operation: { name: "toggleUnderline" },
};

export const strikethrough: ControlConfig = {
  iconKey: "strikeControlIcon",
  isActive: { name: "strike" },
  label: "strikeControlLabel",
  operation: { name: "toggleStrike" },
};

export const clearFormatting: ControlConfig = {
  iconKey: "clearFormattingControlIcon",
  label: "clearFormattingControlLabel",
  operation: { name: "unsetAllMarks" },
};

export const code: ControlConfig = {
  iconKey: "codeControlIcon",
  isActive: { name: "code" },
  label: "codeControlLabel",
  operation: { name: "toggleCode" },
};

export const codeBlock: ControlConfig = {
  iconKey: "codeBlockControlIcon",
  isActive: { name: "codeBlock" },
  label: "codeBlockControlLabel",
  operation: { name: "toggleCodeBlock" },
};

export const h1: ControlConfig = {
  iconKey: "h1ControlIcon",
  isActive: { attributes: { level: 1 }, name: "heading" },
  label: "h1ControlLabel",
  operation: { attributes: { level: 1 }, name: "toggleHeading" },
};

export const h2: ControlConfig = {
  iconKey: "h2ControlIcon",
  isActive: { attributes: { level: 2 }, name: "heading" },
  label: "h2ControlLabel",
  operation: { attributes: { level: 2 }, name: "toggleHeading" },
};

export const h3: ControlConfig = {
  iconKey: "h3ControlIcon",
  isActive: { attributes: { level: 3 }, name: "heading" },
  label: "h3ControlLabel",
  operation: { attributes: { level: 3 }, name: "toggleHeading" },
};

export const h4: ControlConfig = {
  iconKey: "h4ControlIcon",
  isActive: { attributes: { level: 4 }, name: "heading" },
  label: "h4ControlLabel",
  operation: { attributes: { level: 4 }, name: "toggleHeading" },
};

export const bulletList: ControlConfig = {
  iconKey: "bulletListControlIcon",
  isActive: { name: "bulletList" },
  label: "bulletListControlLabel",
  operation: { name: "toggleBulletList" },
};

export const orderedList: ControlConfig = {
  iconKey: "orderedListControlIcon",
  isActive: { name: "orderedList" },
  label: "orderedListControlLabel",
  operation: { name: "toggleOrderedList" },
};

export const blockquote: ControlConfig = {
  iconKey: "blockquoteControlIcon",
  isActive: { name: "blockquote" },
  label: "blockquoteControlLabel",
  operation: { name: "toggleBlockquote" },
};

export const hr: ControlConfig = {
  iconKey: "hrControlIcon",
  label: "hrControlLabel",
  operation: { name: "setHorizontalRule" },
};

export const unlink: ControlConfig = {
  iconKey: "unlinkControlIcon",
  label: "unlinkControlLabel",
  operation: { name: "unsetLink" },
};

export const undo: ControlConfig = {
  iconKey: "undoControlIcon",
  isDisabled: (editor) =>
    !(editor.can() as unknown as HistoryCanCommands).undo(),
  label: "undoControlLabel",
  operation: { name: "undo" },
};

export const redo: ControlConfig = {
  iconKey: "redoControlIcon",
  isDisabled: (editor) =>
    !(editor.can() as unknown as HistoryCanCommands).redo(),
  label: "redoControlLabel",
  operation: { name: "redo" },
};

export const h5: ControlConfig = {
  iconKey: "h5ControlIcon",
  isActive: { attributes: { level: 5 }, name: "heading" },
  label: "h5ControlLabel",
  operation: { attributes: { level: 5 }, name: "toggleHeading" },
};

export const h6: ControlConfig = {
  iconKey: "h6ControlIcon",
  isActive: { attributes: { level: 6 }, name: "heading" },
  label: "h6ControlLabel",
  operation: { attributes: { level: 6 }, name: "toggleHeading" },
};

export const alignLeft: ControlConfig = {
  iconKey: "alignLeftControlIcon",
  isActive: { attrs: { textAlign: "left" } },
  label: "alignLeftControlLabel",
  operation: { attributes: "left", name: "setTextAlign" },
};

export const alignCenter: ControlConfig = {
  iconKey: "alignCenterControlIcon",
  isActive: { attrs: { textAlign: "center" } },
  label: "alignCenterControlLabel",
  operation: { attributes: "center", name: "setTextAlign" },
};

export const alignRight: ControlConfig = {
  iconKey: "alignRightControlIcon",
  isActive: { attrs: { textAlign: "right" } },
  label: "alignRightControlLabel",
  operation: { attributes: "right", name: "setTextAlign" },
};

export const alignJustify: ControlConfig = {
  iconKey: "alignJustifyControlIcon",
  isActive: { attrs: { textAlign: "justify" } },
  label: "alignJustifyControlLabel",
  operation: { attributes: "justify", name: "setTextAlign" },
};

export const highlight: ControlConfig = {
  iconKey: "highlightControlIcon",
  isActive: { name: "highlight" },
  label: "highlightControlLabel",
  operation: { name: "toggleHighlight" },
};

export const subscript: ControlConfig = {
  iconKey: "subscriptControlIcon",
  isActive: { name: "subscript" },
  label: "subscriptControlLabel",
  operation: { name: "toggleSubscript" },
};

export const superscript: ControlConfig = {
  iconKey: "superscriptControlIcon",
  isActive: { name: "superscript" },
  label: "superscriptControlLabel",
  operation: { name: "toggleSuperscript" },
};
