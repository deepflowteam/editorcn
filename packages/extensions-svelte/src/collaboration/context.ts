import type { Room } from "@liveblocks/client";
import { getContext, hasContext, setContext } from "svelte";

const key = Symbol.for("editorcn.collaboration-room");

export const setCollaborationRoom = (room: Room) => setContext(key, room);

/**
 * The Liveblocks room of the surrounding `CollaborationRoom`, for presence,
 * storage and events of your own. Call it during component init.
 */
export const useCollaborationRoom = (): Room => {
  if (!hasContext(key)) {
    throw new Error("Use this inside a CollaborationRoom.");
  }
  return getContext<Room>(key);
};
