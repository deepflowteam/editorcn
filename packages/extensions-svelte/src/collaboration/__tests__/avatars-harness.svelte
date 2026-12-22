<script lang="ts">
  import type { Room } from "@liveblocks/client";

  import CollaboratorAvatars from "../avatars.svelte";
  import { setCollaborationRoom } from "../context";

  let { max, room }: { max?: number; room: Room } = $props();

  // svelte-ignore state_referenced_locally
  setCollaborationRoom(room);
</script>

<CollaboratorAvatars {max} />
