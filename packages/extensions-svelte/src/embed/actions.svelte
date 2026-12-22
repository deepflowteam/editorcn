<script lang="ts" module>
  import TextAlignCenter from "@lucide/svelte/icons/text-align-center";
  import TextAlignEnd from "@lucide/svelte/icons/text-align-end";
  import TextAlignStart from "@lucide/svelte/icons/text-align-start";

  import type { IconComponent } from "../core/icon";
  import type { ExtensionLabelKey } from "../core/labels";
  import type { EmbedAlign, EmbedAttributes, EmbedKind } from "./types";

  const ALIGNS: {
    align: EmbedAlign;
    Icon: IconComponent;
    label: ExtensionLabelKey;
  }[] = [
    { Icon: TextAlignStart, align: "left", label: "alignLeft" },
    { Icon: TextAlignCenter, align: "center", label: "alignCenter" },
    { Icon: TextAlignEnd, align: "right", label: "alignRight" },
  ];
</script>

<script lang="ts">
  import Copy from "@lucide/svelte/icons/copy";
  import Ellipsis from "@lucide/svelte/icons/ellipsis";
  import Link from "@lucide/svelte/icons/link";
  import Maximize2 from "@lucide/svelte/icons/maximize-2";
  import Trash2 from "@lucide/svelte/icons/trash-2";

  import { useToolbar } from "../core/context";
  import Button from "../ui/button.svelte";
  import DropdownMenuContent from "../ui/dropdown-content.svelte";
  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import DropdownMenu from "../ui/dropdown-menu.svelte";
  import DropdownMenuSeparator from "../ui/dropdown-separator.svelte";
  import Popover from "../ui/popover.svelte";
  import PopoverContent from "../ui/popover-content.svelte";
  import Separator from "../ui/separator.svelte";
  import { portal } from "../ui/use-floating.svelte";
  import EmbedForm from "./form.svelte";

  // The bar of actions under a selected embed, at `anchor`'s bottom right.
  let {
    anchor,
    attrs,
    deleteNode,
    duplicate,
    formOpen = $bindable(),
    kind,
    moreOpen = $bindable(),
    updateAttributes,
  }: {
    anchor: DOMRect;
    attrs: EmbedAttributes;
    deleteNode: () => void;
    duplicate: () => void;
    formOpen: boolean;
    kind: EmbedKind;
    moreOpen: boolean;
    updateAttributes: (attributes: Partial<EmbedAttributes>) => void;
  } = $props();

  const toolbar = useToolbar();
  const labels = $derived(toolbar.labels);
</script>

<div
  {@attach portal}
  class="ext-embed-actions fixed z-60 flex ec-ext-embed-actions items-center"
  style:right="{window.innerWidth - anchor.right}px"
  style:top="{anchor.bottom + 8}px"
>
  {#each ALIGNS as { Icon, align, label } (align)}
    <Button
      active={attrs.align === align}
      onclick={() => updateAttributes({ align })}
      size="icon-sm"
      tooltip={labels[label]}
    >
      <Icon />
    </Button>
  {/each}
  <Separator orientation="vertical" />
  <Popover align="end" bind:open={formOpen}>
    {#snippet trigger(props)}
      <Button {...props} size="icon-sm" tooltip={labels.replaceLink}>
        <Link />
      </Button>
    {/snippet}
    <PopoverContent class="ext-embed-popover ec-ext-embed-popover">
      <EmbedForm
        initialKind={kind}
        initialUrl={attrs.uri ?? undefined}
        onSubmit={(uri, next) => {
          formOpen = false;
          updateAttributes({ node: next, uri });
        }}
      />
    </PopoverContent>
  </Popover>
  <DropdownMenu bind:open={moreOpen}>
    {#snippet trigger(props)}
      <Button {...props} size="icon-sm" tooltip={labels.embedOptions}>
        <Ellipsis />
      </Button>
    {/snippet}
    <DropdownMenuContent>
      <DropdownMenuItem onclick={duplicate}>
        <Copy />
        {labels.duplicate}
      </DropdownMenuItem>
      <DropdownMenuItem
        onclick={() => {
          moreOpen = false;
          updateAttributes({ width: "100%" });
        }}
      >
        <Maximize2 />
        {labels.fullWidth}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        danger
        onclick={() => {
          moreOpen = false;
          deleteNode();
        }}
      >
        <Trash2 />
        {labels.deleteEmbed}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</div>
