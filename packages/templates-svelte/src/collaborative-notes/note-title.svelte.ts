import { useCollaborationRoom } from "@editorcn/extensions-svelte/collaboration";
import type { LiveObject, LsonObject } from "@liveblocks/client";
import { untrack } from "svelte";

/** The page title, shared through the room's storage. */
export const useNoteTitle = () => {
  const room = useCollaborationRoom();
  let root = $state.raw<LiveObject<LsonObject> | null>(null);
  let title = $state("");

  $effect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const load = async () => {
      const storage = await room.getStorage();
      if (!active) {
        return;
      }
      const live = storage.root as LiveObject<LsonObject>;
      const read = () => {
        untrack(() => {
          const value = live.get("title");
          title = typeof value === "string" ? value : "";
        });
      };
      root = live;
      read();
      unsubscribe = room.subscribe(live, read);
    };
    void load();
    return () => {
      active = false;
      unsubscribe?.();
    };
  });

  return {
    get loaded() {
      return root !== null;
    },
    get value() {
      return title;
    },
    set value(next: string) {
      root?.set("title", next);
    },
  };
};
