import type { HTMLButtonAttributes } from "svelte/elements";
export interface DropdownItemProps extends HTMLButtonAttributes {
    active?: boolean;
    danger?: boolean;
    ref?: HTMLButtonElement | null;
}
declare const DropdownItem: import("svelte").Component<DropdownItemProps, {}, "ref">;
type DropdownItem = ReturnType<typeof DropdownItem>;
export default DropdownItem;
