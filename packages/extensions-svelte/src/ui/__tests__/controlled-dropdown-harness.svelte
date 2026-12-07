<script lang="ts">
  import { untrack } from "svelte";

  import Button from "../button.svelte";
  import DropdownMenuContent from "../dropdown-content.svelte";
  import DropdownMenuItem from "../dropdown-item.svelte";
  import DropdownMenu from "../dropdown-menu.svelte";

  // React-style controlled use: `open` plus `onOpenChange`, no binding.
  let { initial = false }: { initial?: boolean } = $props();

  let open = $state(untrack(() => initial));
  const changes: boolean[] = [];

  export const getChanges = () => changes;
</script>

<DropdownMenu
  {open}
  side="right"
  onOpenChange={(next) => {
    changes.push(next);
    open = next;
  }}
>
  {#snippet trigger(props)}
    <Button {...props}>Menu</Button>
  {/snippet}
  <DropdownMenuContent>
    <DropdownMenuItem>Item</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
<button
  type="button"
  data-testid="external"
  onclick={() => {
    open = !open;
  }}>External</button
>
