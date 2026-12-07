import type { VariantProps } from "tailwind-variants";
export declare const toggleVariants: import("tailwind-variants").TVReturnType<{
    size: {
        default: string;
        lg: string;
        sm: string;
    };
    variant: {
        default: string;
        outline: string;
    };
}, undefined, "group/toggle inline-flex items-center justify-center ec-rte-toggle whitespace-nowrap outline-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0", undefined, undefined, undefined>;
export type ToggleSize = VariantProps<typeof toggleVariants>["size"];
export type ToggleVariant = VariantProps<typeof toggleVariants>["variant"];
import { Toggle as TogglePrimitive } from "bits-ui";
type $$ComponentProps = TogglePrimitive.RootProps & {
    size?: ToggleSize;
    variant?: ToggleVariant;
};
declare const Toggle: import("svelte").Component<$$ComponentProps, {}, "ref" | "pressed">;
type Toggle = ReturnType<typeof Toggle>;
export default Toggle;
