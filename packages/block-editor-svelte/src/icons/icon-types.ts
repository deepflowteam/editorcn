import type { Component } from "svelte";

/** Any Svelte icon component, such as one from `@lucide/svelte`. */
export type IconComponent = Component<{ class?: string }>;

export interface BlockEditorIcons {
  alignCenterIcon: IconComponent;
  alignLeftIcon: IconComponent;
  alignRightIcon: IconComponent;
  boldIcon: IconComponent;
  checkIcon: IconComponent;
  codeBlockLanguageIcon: IconComponent;
  codeIcon: IconComponent;
  copyIcon: IconComponent;
  deleteIcon: IconComponent;
  dragHandleIcon: IconComponent;
  dropdownArrowIcon: IconComponent;
  fallbackIcon: IconComponent;
  italicIcon: IconComponent;
  /** Code block language icons, keyed by language name. */
  languageIcons: Record<string, IconComponent>;
  linkIcon: IconComponent;
  searchIcon: IconComponent;
  slashBlockquoteIcon: IconComponent;
  slashBulletListIcon: IconComponent;
  slashCalloutIcon: IconComponent;
  slashCodeBlockIcon: IconComponent;
  slashDividerIcon: IconComponent;
  slashExportMarkdownIcon: IconComponent;
  slashHeadingIcon: IconComponent;
  slashImageIcon: IconComponent;
  slashImportMarkdownIcon: IconComponent;
  slashOrderedListIcon: IconComponent;
  slashTableIcon: IconComponent;
  slashTaskListIcon: IconComponent;
  slashTextIcon: IconComponent;
  slashToggleIcon: IconComponent;
  strikethroughIcon: IconComponent;
  underlineIcon: IconComponent;
  unlinkIcon: IconComponent;
}
