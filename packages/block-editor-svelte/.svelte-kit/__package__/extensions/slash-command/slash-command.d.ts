import { Extension } from "@tiptap/core";
import type { Editor, Range } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import type { SuggestionOptions } from "@tiptap/suggestion";
import type { IconComponent } from "../../icons/icon-types";
export type OnCommandSelect = (props: {
    editor: Editor;
    range: Range;
}) => void;
export interface SlashCommandSuggestionItem {
    id: string;
    title: string;
    description: string;
    keywords: string[];
    icon?: IconComponent;
    group?: string;
    command: OnCommandSelect;
}
export interface SlashCommandOptions<Item extends SlashCommandSuggestionItem = SlashCommandSuggestionItem> {
    suggestion: Omit<SuggestionOptions<Item>, "editor">;
}
export declare const slashCommandPluginKey: PluginKey<any>;
export declare const SlashCommand: Extension<SlashCommandOptions<SlashCommandSuggestionItem>, any>;
