<script lang="ts">
  import { useCollaborationRoom } from "../context";
  import CollaborationRoom from "../room.svelte";

  let { roomId }: { roomId: string } = $props();
</script>

{#snippet child()}
  <p data-testid="child">{useCollaborationRoom().id}</p>
{/snippet}

<CollaborationRoom publicApiKey="pk_test" {roomId} user={{ color: "#16a34a", name: "Ada" }}>
  {@render child()}
</CollaborationRoom>
