import type { HTMLButtonAttributes } from "svelte/elements";
export interface ButtonProps extends HTMLButtonAttributes {
    active?: boolean;
    ref?: HTMLButtonElement | null;
}
declare const Button: import("svelte").Component<ButtonProps, {}, "ref">;
type Button = ReturnType<typeof Button>;
export default Button;
