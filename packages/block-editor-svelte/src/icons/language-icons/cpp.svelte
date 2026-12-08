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
  <circle cx="9.5" cy="12" r="6.5" />
  <path d="M12.3 9.7a3.3 3.3 0 1 0 0 4.6" />
  <path d="M15.7 10.5v3M14.2 12h3" />
  <path d="M19.3 10.5v3M17.8 12h3" />
</svg>
