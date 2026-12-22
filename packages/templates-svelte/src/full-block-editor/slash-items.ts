import { defaultSlashCommandItems } from "@editorcn/block-editor-svelte";
import type { SlashCommandSuggestionItem } from "@editorcn/block-editor-svelte";
import { aiSlashCommandItem } from "@editorcn/extensions-svelte/ai";
import { calloutSlashCommandItem } from "@editorcn/extensions-svelte/callout";
import { embedSlashCommandItem } from "@editorcn/extensions-svelte/embed";
import { imagePlaceholderSlashCommandItem } from "@editorcn/extensions-svelte/image-placeholder";
import { getMarkdownSlashCommandItems } from "@editorcn/extensions-svelte/markdown";
import { mermaidSlashCommandItem } from "@editorcn/extensions-svelte/mermaid";
import { tableSlashCommandItem } from "@editorcn/extensions-svelte/table";
import { toggleSlashCommandItem } from "@editorcn/extensions-svelte/toggle";

export const createSlashItems = (
  markdownFilename: string,
  withAi = false
): SlashCommandSuggestionItem[] => [
  ...(withAi ? [aiSlashCommandItem] : []),
  ...defaultSlashCommandItems,
  imagePlaceholderSlashCommandItem,
  tableSlashCommandItem,
  calloutSlashCommandItem,
  embedSlashCommandItem,
  toggleSlashCommandItem,
  mermaidSlashCommandItem,
  ...getMarkdownSlashCommandItems(markdownFilename),
];
