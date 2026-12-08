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
  <rect x="2.5" y="4" width="19" height="16" rx="2" />
  <path d="M6.5 9.5l3.5 3-3.5 3" />
  <path d="M12 15.5h5.5" />
</svg>
