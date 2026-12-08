<script lang="ts">
  import { Tooltip } from "bits-ui";

  import { findRichTextEditorContext } from "../core/context";
  import type { RichTextEditorControlProps } from "../core/types";
  import Toggle from "../primitives/toggle.svelte";
  import { mergeProps } from "../ui/merge-props";
  import { cn } from "../ui/utils";

  let {
    ref = $bindable(null),
    active = false,
    interactive: _interactive = true,
    class: className,
    children,
    onmousedown,
    onclick,
    disabled,
    title,
    id,
    "aria-label": ariaLabel,
    "aria-controls": ariaControls,
    "aria-expanded": ariaExpanded,
    "aria-haspopup": ariaHaspopup,
    ...restProps
  }: RichTextEditorControlProps = $props();

  const context = findRichTextEditorContext();

  // A trigger (dialog, popover) passes its element ref as an attachment under
  // a symbol key, like the ref React forwards. Other props are dropped, as in
  // React.
  const attachments = $derived(
    Object.fromEntries(
      Object.getOwnPropertySymbols(restProps).map((key) => [
        key,
        (restProps as Record<symbol, unknown>)[key],
      ])
    )
  );

  const ownProps = $derived({
    ...attachments,
    "aria-controls": ariaControls,
    "aria-expanded": ariaExpanded,
    "aria-haspopup": ariaHaspopup,
    "aria-label": ariaLabel,
    onclick,
    // Keep the editor's selection when the control is pressed.
    onmousedown: (event: MouseEvent & { currentTarget: HTMLButtonElement }) => {
      event.preventDefault();
      onmousedown?.(event);
    },
  });
</script>

{#snippet toggle(triggerProps: Record<string, unknown>)}
  <Toggle
    bind:ref
    {...mergeProps(triggerProps, ownProps)}
    bind:pressed={() => active, () => {}}
    size="sm"
    disabled={disabled ?? false}
    class={cn(
      "rte-control-button inline-flex ec-rte-control-button items-center justify-center",
      className
    )}
  >
    {@render children?.()}
  </Toggle>
{/snippet}

{#if title && context}
  <Tooltip.Trigger tether={context.tooltip} payload={title} id={id ?? undefined}>
    {#snippet child({ props })}
      {@render toggle(props)}
    {/snippet}
  </Tooltip.Trigger>
{:else}
  {@render toggle({ id })}
{/if}
