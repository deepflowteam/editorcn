<script lang="ts">
  import DropdownMenuItem from "../dropdown-item.svelte";
  import PopoverContent from "../popover-content.svelte";
  import Popover from "../popover.svelte";

  let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<div data-testid="host">
  <Popover bind:open side="top" align="end" sideOffset={6}>
    {#snippet trigger(props)}
      <button type="button" {...props}>Open popover</button>
    {/snippet}
    <PopoverContent role="dialog" aria-label="Popover">
      <DropdownMenuItem>Import</DropdownMenuItem>
    </PopoverContent>
  </Popover>
</div>
