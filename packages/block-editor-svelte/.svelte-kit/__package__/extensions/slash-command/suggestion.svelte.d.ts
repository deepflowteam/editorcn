import type { SuggestionOptions } from "@tiptap/suggestion";
import type { SlashCommandSuggestionItem } from "./slash-command";
type SuggestionType = Omit<SuggestionOptions<SlashCommandSuggestionItem>, "editor">;
export declare const defaultSlashCommandItems: SlashCommandSuggestionItem[];
export declare const getSlashCommandSuggestion: (customItems?: SlashCommandSuggestionItem[]) => SuggestionType;
export {};
