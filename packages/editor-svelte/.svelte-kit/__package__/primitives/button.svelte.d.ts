import type { VariantProps } from "tailwind-variants";
export declare const buttonVariants: import("tailwind-variants").TVReturnType<{
    size: {
        default: string;
        icon: string;
        "icon-lg": string;
        "icon-sm": string;
        "icon-xs": string;
        lg: string;
        sm: string;
        xs: string;
    };
    variant: {
        default: string;
        destructive: string;
        ghost: string;
        link: string;
        outline: string;
        secondary: string;
    };
}, undefined, "group/button inline-flex shrink-0 items-center justify-center ec-rte-button bg-clip-padding whitespace-nowrap outline-none select-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0", undefined, undefined, undefined>;
export type ButtonSize = VariantProps<typeof buttonVariants>["size"];
export type ButtonVariant = VariantProps<typeof buttonVariants>["variant"];
import type { HTMLButtonAttributes } from "svelte/elements";
type $$ComponentProps = HTMLButtonAttributes & {
    ref?: HTMLButtonElement | null;
    size?: ButtonSize;
    variant?: ButtonVariant;
};
declare const Button: import("svelte").Component<$$ComponentProps, {}, "ref">;
type Button = ReturnType<typeof Button>;
export default Button;
