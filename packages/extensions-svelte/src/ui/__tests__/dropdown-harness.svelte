<script lang="ts">
  import Button from "../button.svelte";
  import DropdownMenuContent from "../dropdown-content.svelte";
  import DropdownMenuItem from "../dropdown-item.svelte";
  import DropdownMenu from "../dropdown-menu.svelte";
  import DropdownMenuSeparator from "../dropdown-separator.svelte";

  // Uncontrolled unless the test binds or passes `open`.
  let {
    open = $bindable(false),
    onOpenChange,
  }: { open?: boolean; onOpenChange?: (open: boolean) => void } = $props();

  export const getOpen = () => open;
</script>

<DropdownMenu bind:open {onOpenChange}>
  {#snippet trigger(props)}
    <Button {...props} size="icon-sm" tooltip="More">More</Button>
  {/snippet}
  <DropdownMenuContent aria-label="Actions">
    <DropdownMenuItem>Duplicate</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem danger>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
<button type="button" data-testid="outside">Outside</button>
