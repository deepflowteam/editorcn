import type { HTMLAttributes } from "svelte/elements";
export interface DropdownProps extends HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "language" | "color";
    ref?: HTMLDivElement | null;
}
declare const Dropdown: import("svelte").Component<DropdownProps, {}, "ref">;
type Dropdown = ReturnType<typeof Dropdown>;
export default Dropdown;
