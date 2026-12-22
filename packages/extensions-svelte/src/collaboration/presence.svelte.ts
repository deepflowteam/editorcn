import { untrack } from "svelte";
import { createSubscriber } from "svelte/reactivity";

import { useCollaborationRoom } from "./context";

/** Who is in the room and the connection status, as reactive getters. */
export const usePresence = () => {
  const room = useCollaborationRoom();
  // Room events can fire while a block tears down, where a tracked state
  // write throws.
  const others = createSubscriber((update) =>
    room.subscribe("others", () => untrack(update))
  );
  const self = createSubscriber((update) =>
    room.subscribe("my-presence", () => untrack(update))
  );
  const status = createSubscriber((update) =>
    room.subscribe("status", () => untrack(update))
  );
  return {
    get others() {
      others();
      return room.getOthers();
    },
    get self() {
      self();
      return room.getPresence();
    },
    get status() {
      status();
      return room.getStatus();
    },
  };
};
