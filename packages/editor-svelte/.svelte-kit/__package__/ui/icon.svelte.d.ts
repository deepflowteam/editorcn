import type { HTMLAttributes } from "svelte/elements";
export interface IconProps extends HTMLAttributes<HTMLSpanElement> {
    ref?: HTMLSpanElement | null;
}
declare const Icon: import("svelte").Component<IconProps, {}, "ref">;
type Icon = ReturnType<typeof Icon>;
export default Icon;
