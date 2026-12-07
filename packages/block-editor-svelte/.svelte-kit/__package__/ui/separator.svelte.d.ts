import type { HTMLAttributes } from "svelte/elements";
export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
}
declare const Separator: import("svelte").Component<SeparatorProps, {}, "ref">;
type Separator = ReturnType<typeof Separator>;
export default Separator;
