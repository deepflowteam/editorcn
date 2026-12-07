<script lang="ts" module>
  import { tv } from "tailwind-variants";
  import type { VariantProps } from "tailwind-variants";

  export const toggleVariants = tv({
    base: "group/toggle inline-flex items-center justify-center ec-rte-toggle whitespace-nowrap outline-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "ec-rte-toggle-size-default",
        lg: "ec-rte-toggle-size-lg",
        sm: "ec-rte-toggle-size-sm",
      },
      variant: {
        default: "ec-rte-toggle-variant-default",
        outline: "ec-rte-toggle-variant-outline",
      },
    },
  });

  export type ToggleSize = VariantProps<typeof toggleVariants>["size"];
  export type ToggleVariant = VariantProps<typeof toggleVariants>["variant"];
</script>

<script lang="ts">
  import { Toggle as TogglePrimitive } from "bits-ui";

  import { cn } from "../ui/utils";

  let {
    ref = $bindable(null),
    pressed = $bindable(false),
    class: className,
    size = "default",
    variant = "default",
    ...restProps
  }: TogglePrimitive.RootProps & {
    size?: ToggleSize;
    variant?: ToggleVariant;
  } = $props();
</script>

<TogglePrimitive.Root
  bind:ref
  bind:pressed
  data-slot="toggle"
  class={cn(toggleVariants({ size, variant }), className)}
  {...restProps}
/>
