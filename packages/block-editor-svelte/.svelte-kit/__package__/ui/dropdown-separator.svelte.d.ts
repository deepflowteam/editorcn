import type { HTMLAttributes } from "svelte/elements";
export interface DropdownSeparatorProps extends HTMLAttributes<HTMLDivElement> {
    ref?: HTMLDivElement | null;
}
declare const DropdownSeparator: import("svelte").Component<DropdownSeparatorProps, {}, "ref">;
type DropdownSeparator = ReturnType<typeof DropdownSeparator>;
export default DropdownSeparator;
