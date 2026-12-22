<script lang="ts" module>
  import type { ClientOptions } from "@liveblocks/client";
  import type { Snippet } from "svelte";

  import type { CollaborationUser } from "./user";

  export type CollaborationRoomProps = ClientOptions & {
    children: Snippet;
    /** Shown while connecting. */
    fallback?: Snippet;
    roomId: string;
    user: CollaborationUser;
  };

  let openRooms = 0;
</script>

<script lang="ts">
  import { createClient } from "@liveblocks/client";
  import type { Room } from "@liveblocks/client";
  import { onMount, untrack } from "svelte";

  import RoomProvider from "./room-provider.svelte";
  import { toPresenceUser } from "./user";

  let { children, fallback, roomId, user, ...client }: CollaborationRoomProps = $props();

  let connected = $state.raw<Room | null>(null);

  // Liveblocks adds its badge to the page and leaves it there.
  onMount(() => {
    openRooms += 1;
    return () => {
      openRooms -= 1;
      if (openRooms === 0) {
        document.querySelector("#liveblocks-badge")?.remove();
      }
    };
  });

  // Client options are read once, like the props of `LiveblocksProvider`.
  // The effect runs in the browser only, so the server renders the fallback.
  const liveblocks = createClient(untrack(() => ({ ...client })) as ClientOptions);

  $effect(() => {
    const id = roomId;
    return untrack(() => {
      const { leave, room } = liveblocks.enterRoom(id, {
        initialPresence: { user: toPresenceUser(user) },
      });
      // `getSelf()` is still null when the status turns "connected"; the room
      // state follows, announced by an "others" event. Children stay mounted
      // while the room reconnects.
      const update = () => {
        if (room.getSelf()) {
          untrack(() => {
            connected = room;
          });
        }
      };
      const unsubscribe = room.subscribe("others", update);
      update();
      return () => {
        unsubscribe();
        connected = null;
        leave();
      };
    });
  });
</script>

{#if connected}
  {#key connected}
    <RoomProvider room={connected} {children} />
  {/key}
{:else if fallback}
  {@render fallback()}
{:else}
  <div
    aria-busy="true"
    aria-label="Connecting"
    class="ext-collaboration-fallback ec-ext-collaboration-fallback"
  ></div>
{/if}
