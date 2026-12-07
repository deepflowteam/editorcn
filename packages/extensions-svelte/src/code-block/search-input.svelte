<!--
  @component
  The search field at the top of the code block's language and actions
  menus, port of the React view's `SearchInput`. Props: every `<input>`
  attribute and event handler, `ref` (bindable).
-->
<script lang="ts">
  import Search from "@lucide/svelte/icons/search";

  import Input from "../ui/input.svelte";
  import type { InputProps } from "../ui/input.svelte";

  let { ref = $bindable(null), ...restProps }: InputProps = $props();
</script>

<div
  class="ext-code-block-search sticky top-0 z-2 ec-ext-code-block-search flex items-center [&>svg]:pointer-events-none [&>svg]:absolute [&>svg]:left-3"
>
  <Search />
  <Input bind:ref class="ec-ext-code-block-search-input" {...restProps} />
</div>
