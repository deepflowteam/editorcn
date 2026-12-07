import type { HTMLAttributes } from "svelte/elements";
export interface SlashMenuProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
}
declare const SlashMenu: import("svelte").Component<SlashMenuProps, {}, "ref">;
type SlashMenu = ReturnType<typeof SlashMenu>;
export default SlashMenu;
