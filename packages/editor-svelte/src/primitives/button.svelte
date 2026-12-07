<script lang="ts" module>
  import { tv } from "tailwind-variants";
  import type { VariantProps } from "tailwind-variants";

  export const buttonVariants = tv({
    base: "group/button inline-flex shrink-0 items-center justify-center ec-rte-button bg-clip-padding whitespace-nowrap outline-none select-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "ec-rte-button-size-default",
        icon: "ec-rte-button-size-icon",
        "icon-lg": "ec-rte-button-size-icon-lg",
        "icon-sm": "ec-rte-button-size-icon-sm",
        "icon-xs": "ec-rte-button-size-icon-xs",
        lg: "ec-rte-button-size-lg",
        sm: "ec-rte-button-size-sm",
        xs: "ec-rte-button-size-xs",
      },
      variant: {
        default: "ec-rte-button-variant-default",
        destructive: "ec-rte-button-variant-destructive",
        ghost: "ec-rte-button-variant-ghost",
        link: "ec-rte-button-variant-link",
        outline: "ec-rte-button-variant-outline",
        secondary: "ec-rte-button-variant-secondary",
      },
    },
  });

  export type ButtonSize = VariantProps<typeof buttonVariants>["size"];
  export type ButtonVariant = VariantProps<typeof buttonVariants>["variant"];
</script>

<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  import { cn } from "../ui/utils";

  let {
    ref = $bindable(null),
    class: className,
    size = "default",
    variant = "default",
    type = "button",
    children,
    ...restProps
  }: HTMLButtonAttributes & {
    ref?: HTMLButtonElement | null;
    size?: ButtonSize;
    variant?: ButtonVariant;
  } = $props();
</script>

<button
  bind:this={ref}
  data-slot="button"
  {type}
  class={cn(buttonVariants({ size, variant }), className)}
  {...restProps}
>
  {@render children?.()}
</button>
