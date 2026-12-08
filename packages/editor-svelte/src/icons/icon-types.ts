import type { Component } from "svelte";

/** Any Svelte icon component, such as one from `@lucide/svelte`. */
export type IconComponent = Component<{ class?: string }>;

export interface RichTextEditorIcons {
  boldControlIcon: IconComponent;
  italicControlIcon: IconComponent;
  underlineControlIcon: IconComponent;
  strikeControlIcon: IconComponent;
  clearFormattingControlIcon: IconComponent;
  codeControlIcon: IconComponent;
  codeBlockControlIcon: IconComponent;
  h1ControlIcon: IconComponent;
  h2ControlIcon: IconComponent;
  h3ControlIcon: IconComponent;
  h4ControlIcon: IconComponent;
  h5ControlIcon: IconComponent;
  h6ControlIcon: IconComponent;
  bulletListControlIcon: IconComponent;
  orderedListControlIcon: IconComponent;
  blockquoteControlIcon: IconComponent;
  hrControlIcon: IconComponent;
  linkControlIcon: IconComponent;
  unlinkControlIcon: IconComponent;
  undoControlIcon: IconComponent;
  redoControlIcon: IconComponent;
  alignLeftControlIcon: IconComponent;
  alignCenterControlIcon: IconComponent;
  alignRightControlIcon: IconComponent;
  alignJustifyControlIcon: IconComponent;
  highlightControlIcon: IconComponent;
  subscriptControlIcon: IconComponent;
  superscriptControlIcon: IconComponent;
  /** Code block language icons, keyed by language name. */
  languageIcons: Record<string, IconComponent>;
}

export type ControlIconKey = Exclude<
  keyof RichTextEditorIcons,
  "languageIcons"
>;
