<script lang="ts">
  import Control from "../control.svelte";

  // Binds the control's `ref` so the test can compare it to the button.
  let ref = $state<HTMLButtonElement | null>(null);

  export const getRef = () => ref;
</script>

<Control bind:ref aria-label="Bold">icon</Control>
