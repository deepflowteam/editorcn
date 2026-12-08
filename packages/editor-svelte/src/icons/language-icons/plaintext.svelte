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
  <rect x="4" y="2.5" width="16" height="19" rx="2" />
  <line x1="7.5" y1="7.5" x2="16.5" y2="7.5" />
  <line x1="7.5" y1="11.5" x2="16.5" y2="11.5" />
  <line x1="7.5" y1="15.5" x2="13.5" y2="15.5" />
</svg>
