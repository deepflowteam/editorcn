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
  <path d="M9.7 7.5l-1 9" />
  <path d="M15.3 7.5l-1 9" />
  <path d="M7 10.3h11" />
  <path d="M6.5 14.3h11" />
</svg>
