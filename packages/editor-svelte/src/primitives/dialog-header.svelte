<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  import { cn } from "../ui/utils";

  let {
    class: className,
    children,
    ...restProps
  }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
  data-slot="dialog-header"
  class={cn("flex flex-col ec-rte-dialog-header", className)}
  {...restProps}
>
  {@render children?.()}
</div>
