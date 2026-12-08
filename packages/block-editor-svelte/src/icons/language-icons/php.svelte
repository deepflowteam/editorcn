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
  <path d="M11.5 8.5L7.5 12l4 3.5" />
  <path d="M15.2 8.2c1.1 0 1.9.6 1.9 1.6 0 1.1-.9 1.5-1.8 1.8-.6.2-1 .5-1 1.1" />
  <circle cx="14.3" cy="16.2" r=".5" fill="currentColor" stroke="none" />
</svg>
