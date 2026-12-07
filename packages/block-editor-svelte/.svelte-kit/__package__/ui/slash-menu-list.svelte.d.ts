import type { HTMLAttributes } from "svelte/elements";
export interface SlashMenuListProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
}
declare const SlashMenuList: import("svelte").Component<SlashMenuListProps, {}, "ref">;
type SlashMenuList = ReturnType<typeof SlashMenuList>;
export default SlashMenuList;
