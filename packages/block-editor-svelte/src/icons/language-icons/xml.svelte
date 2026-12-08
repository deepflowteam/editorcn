<script lang="ts">
  let { class: className }: { class?: string } = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  class={className}
>
  <path d="M8 7l-4.5 5 4.5 5" />
  <path d="M16 7l4.5 5-4.5 5" />
  <path d="M12 8v8" />
</svg>
