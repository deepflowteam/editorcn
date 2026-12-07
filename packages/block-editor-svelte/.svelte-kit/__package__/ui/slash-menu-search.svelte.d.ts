import type { HTMLAttributes } from "svelte/elements";
export interface SlashMenuSearchProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
}
declare const SlashMenuSearch: import("svelte").Component<SlashMenuSearchProps, {}, "ref">;
type SlashMenuSearch = ReturnType<typeof SlashMenuSearch>;
export default SlashMenuSearch;
