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
  <path d="M12.6 9.7A3.3 3.3 0 1 0 12.6 14.3" />
  <path d="M12.6 12h-1.9" />
  <circle cx="17" cy="12" r="2.9" />
</svg>
