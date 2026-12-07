import type { SuggestionKeyDownProps, SuggestionProps } from "@tiptap/suggestion";
import type { SlashCommandSuggestionItem } from "./slash-command";
export interface SuggestionListProps {
    suggestion: SuggestionProps<SlashCommandSuggestionItem, unknown>;
}
export interface SuggestionListExports {
    onKeyDown: (props: SuggestionKeyDownProps) => boolean;
}
declare const SuggestionList: import("svelte").Component<SuggestionListProps, {
    onKeyDown: ({ event }: SuggestionKeyDownProps) => boolean;
}, "">;
type SuggestionList = ReturnType<typeof SuggestionList>;
export default SuggestionList;
