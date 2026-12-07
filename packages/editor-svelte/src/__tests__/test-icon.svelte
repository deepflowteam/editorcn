<script lang="ts">
  // A stand-in icon component for the `icons` prop.
  let { class: className }: { class?: string } = $props();
</script>

<svg class={className} data-testid="custom-icon" aria-hidden="true"></svg>
