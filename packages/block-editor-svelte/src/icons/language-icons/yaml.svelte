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
  <rect x="2.5" y="3" width="19" height="18" rx="2" />
  <path d="M6.5 8h2M9.5 8h8" />
  <path d="M6.5 12h2M9.5 12h6" />
  <path d="M6.5 16h2M9.5 16h7" />
</svg>
