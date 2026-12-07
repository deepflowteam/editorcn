<!--
  @component
  A dropdown menu (`aria-haspopup="menu"`) anchored to a trigger, port of the
  React `DropdownMenu`. Put a `DropdownMenuContent` inside.

  Props: `open` (bindable, default `false`), `onOpenChange(open)`, `side`
  (`"bottom"`, aligned to the trigger's start, or `"right"`, centered; default
  `"bottom"`), `class` (on the portalled wrapper), `children` (the menu).

  Snippet `trigger(props: DropdownMenuTriggerProps)`: spread `props` on the
  trigger so it gets `aria-expanded`, `aria-haspopup`, the toggling `onclick`
  and the anchor attachment:

  ```svelte
  <DropdownMenu bind:open>
    {#snippet trigger(props)}
      <Button {...props} size="icon-sm" tooltip="More"><Ellipsis /></Button>
    {/snippet}
    <DropdownMenuContent>
      <DropdownMenuItem onclick={duplicate}>Duplicate</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  ```

  The menu is portalled to `document.body`, offset 4px from the trigger, and
  closes on Escape or a pointerdown outside the trigger and menu.
-->
<script lang="ts" module>
  import type { Snippet } from "svelte";

  import type { FloatingTriggerProps } from "./floating.svelte";

  export type DropdownMenuSide = "bottom" | "right";
  export type DropdownMenuTriggerProps = FloatingTriggerProps;

  export interface DropdownMenuProps {
    children?: Snippet;
    class?: string;
    onOpenChange?: (open: boolean) => void;
    open?: boolean;
    side?: DropdownMenuSide;
    trigger: Snippet<[DropdownMenuTriggerProps]>;
  }
</script>

<script lang="ts">
  import Floating from "./floating.svelte";

  let {
    children,
    class: className,
    onOpenChange,
    open = $bindable(false),
    side = "bottom",
    trigger,
  }: DropdownMenuProps = $props();
</script>

<Floating
  bind:open
  haspopup="menu"
  align={side === "right" ? "center" : "start"}
  class={className}
  {children}
  {onOpenChange}
  {side}
  {trigger}
/>
