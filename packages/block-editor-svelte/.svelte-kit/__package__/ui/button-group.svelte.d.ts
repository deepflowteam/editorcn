import type { HTMLAttributes } from "svelte/elements";
export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
}
declare const ButtonGroup: import("svelte").Component<ButtonGroupProps, {}, "ref">;
type ButtonGroup = ReturnType<typeof ButtonGroup>;
export default ButtonGroup;
