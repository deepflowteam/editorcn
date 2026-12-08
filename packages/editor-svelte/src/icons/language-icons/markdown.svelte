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
  <rect x="2" y="5" width="20" height="14" rx="2" />
  <path d="M6 15V9l3 4 3-4v6" />
  <path d="M16.5 9v6" />
  <path d="M14.5 13l2 2 2-2" />
</svg>
