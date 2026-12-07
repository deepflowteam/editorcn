<!--
  @component
  A popover (`aria-haspopup="dialog"`) anchored to a trigger, port of the React
  `Popover`. Put a `PopoverContent` inside.

  Props: `open` (bindable, default `false`), `onOpenChange(open)`, `side`
  (`"bottom" | "top" | "left" | "right"`, default `"bottom"`), `align`
  (`"start" | "center" | "end"`, default `"center"`), `sideOffset` (default `4`),
  `class` (on the portalled wrapper), `children` (the content snippet).

  Snippet `trigger(props: PopoverTriggerProps)`: spread `props` on the trigger
  so it gets `aria-expanded`, `aria-haspopup`, the toggling `onclick` and the
  anchor attachment:

  ```svelte
  <Popover bind:open side="bottom" align="start" sideOffset={6}>
    {#snippet trigger(props)}
      <Button {...props} size="icon-sm" tooltip="Emoji"><Smile /></Button>
    {/snippet}
    <PopoverContent>…</PopoverContent>
  </Popover>
  ```

  The content is portalled to `document.body` and closes on Escape or a
  pointerdown outside the trigger and content.
-->
<script lang="ts" module>
  import type { Snippet } from "svelte";

  import type { FloatingTriggerProps } from "./floating.svelte";
  import type { FloatingAlign, FloatingSide } from "./use-floating.svelte";

  export type PopoverAlign = FloatingAlign;
  export type PopoverSide = FloatingSide;
  export type PopoverTriggerProps = FloatingTriggerProps;

  export interface PopoverProps {
    align?: PopoverAlign;
    children?: Snippet;
    class?: string;
    onOpenChange?: (open: boolean) => void;
    open?: boolean;
    side?: PopoverSide;
    sideOffset?: number;
    trigger: Snippet<[PopoverTriggerProps]>;
  }
</script>

<script lang="ts">
  import Floating from "./floating.svelte";

  let {
    align = "center",
    children,
    class: className,
    onOpenChange,
    open = $bindable(false),
    side = "bottom",
    sideOffset = 4,
    trigger,
  }: PopoverProps = $props();
</script>

<Floating
  bind:open
  haspopup="dialog"
  class={className}
  {align}
  {children}
  {onOpenChange}
  {side}
  {sideOffset}
  {trigger}
/>
