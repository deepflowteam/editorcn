<script lang="ts">
  import type { Room } from "@liveblocks/client";
  import type { Snippet } from "svelte";

  import { setCollaborationRoom } from "./context";

  // Mounted once per connected room, so the context never changes under the
  // children.
  let { children, room }: { children: Snippet; room: Room } = $props();

  // svelte-ignore state_referenced_locally
  setCollaborationRoom(room);
</script>

{@render children()}
