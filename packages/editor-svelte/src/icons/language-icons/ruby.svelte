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
  <polygon points="12 2.5 19.5 8 12 21.5 4.5 8" />
  <path d="M4.5 8h15" />
  <path d="M12 2.5v19" />
</svg>
