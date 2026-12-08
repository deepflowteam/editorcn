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
  <rect x="3" y="3" width="18" height="18" rx="4" />
  <path d="M9.5 8.5L6.5 12l3 3.5" />
  <path d="M14.5 8.5L17.5 12l-3 3.5" />
  <path d="M13 7.3l-2 9.4" />
</svg>
