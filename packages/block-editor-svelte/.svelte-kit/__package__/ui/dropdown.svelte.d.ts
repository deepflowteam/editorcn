import type { HTMLAttributes } from "svelte/elements";
export interface DropdownProps extends HTMLAttributes<HTMLDivElement> {
    align?: "default" | "align" | "language";
    ref?: HTMLDivElement | null;
}
declare const Dropdown: import("svelte").Component<DropdownProps, {}, "ref">;
type Dropdown = ReturnType<typeof Dropdown>;
export default Dropdown;
