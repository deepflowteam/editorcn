<!--
  @component
  Menu items for groups of table actions, port of the React `TableActionItems`
  (in `actions.tsx`). Each group is wrapped in a `contents` div, with a
  separator before every group but the first. An action listed in `checked`
  renders as `menuitemcheckbox` with `aria-checked` and a check mark.
-->
<script lang="ts" module>
  import type { ExtensionLabels } from "../core/labels";
  import type { TableAction, TableActionId } from "./actions";

  export interface TableActionItemsProps {
    checked?: Partial<Record<TableActionId, boolean>>;
    disabled?: Partial<Record<TableActionId, boolean>>;
    groups: TableActionId[][];
    labels: ExtensionLabels;
    onSelect: (action: TableAction) => void;
  }
</script>

<script lang="ts">
  import CheckIcon from "@lucide/svelte/icons/check";

  import DropdownMenuItem from "../ui/dropdown-item.svelte";
  import DropdownMenuSeparator from "../ui/dropdown-separator.svelte";
  import { TABLE_ACTIONS } from "./actions";

  let { checked, disabled, groups, labels, onSelect }: TableActionItemsProps =
    $props();
</script>

{#each groups as group, index (group.join(","))}
  <div class="ext-table-action-group contents">
    {#if index > 0}
      <DropdownMenuSeparator />
    {/if}
    {#each group as id (id)}
      {@const action = TABLE_ACTIONS[id]}
      {@const Icon = action.icon}
      {@const isChecked = checked?.[id]}
      <DropdownMenuItem
        role={isChecked === undefined ? "menuitem" : "menuitemcheckbox"}
        aria-checked={isChecked}
        danger={action.danger}
        disabled={disabled?.[id]}
        onclick={() => onSelect(action)}
      >
        <Icon />
        <span class="flex-1">{labels[action.label]}</span>
        {#if isChecked}
          <CheckIcon />
        {/if}
      </DropdownMenuItem>
    {/each}
  </div>
{/each}
