<script lang="ts">
  import Button from "../button.svelte";
  import Input from "../input.svelte";
  import Separator from "../separator.svelte";

  let { tooltip = $bindable("Bold") }: { tooltip?: string } = $props();
  let value = $state("");

  export const getValue = () => value;
</script>

<Button {tooltip} active>B</Button>
<Separator orientation="vertical" />
<Input bind:value placeholder="Search" />
