import type { HTMLAttributes } from "svelte/elements";
export interface DropdownIconProps extends HTMLAttributes<HTMLSpanElement> {
    ref?: HTMLSpanElement | null;
}
declare const DropdownIcon: import("svelte").Component<DropdownIconProps, {}, "ref">;
type DropdownIcon = ReturnType<typeof DropdownIcon>;
export default DropdownIcon;
