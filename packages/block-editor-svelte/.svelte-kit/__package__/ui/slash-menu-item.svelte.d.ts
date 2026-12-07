import type { HTMLButtonAttributes } from "svelte/elements";
export interface SlashMenuItemProps extends HTMLButtonAttributes {
    selected?: boolean;
    ref?: HTMLButtonElement | null;
}
declare const SlashMenuItem: import("svelte").Component<SlashMenuItemProps, {}, "ref">;
type SlashMenuItem = ReturnType<typeof SlashMenuItem>;
export default SlashMenuItem;
