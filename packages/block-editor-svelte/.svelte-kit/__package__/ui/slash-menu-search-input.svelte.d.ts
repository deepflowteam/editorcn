import type { HTMLInputAttributes } from "svelte/elements";
export interface SlashMenuSearchInputProps extends HTMLInputAttributes {
    ref?: HTMLInputElement | null;
}
declare const SlashMenuSearchInput: import("svelte").Component<SlashMenuSearchInputProps, {}, "ref" | "value">;
type SlashMenuSearchInput = ReturnType<typeof SlashMenuSearchInput>;
export default SlashMenuSearchInput;
