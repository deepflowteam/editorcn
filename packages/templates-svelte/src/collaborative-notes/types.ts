import type { CollaborationUser } from "@editorcn/extensions-svelte/collaboration";
import type { ClientOptions } from "@liveblocks/client";
import type { Content } from "@tiptap/core";

/** Takes `publicApiKey` or `authEndpoint`, and any other Liveblocks client option. */
export type CollaborativeNotesProps = ClientOptions & {
  class?: string;
  initialContent?: Content;
  onShare?: () => void;
  placeholder?: string;
  roomId: string;
  titlePlaceholder?: string;
  user?: CollaborationUser;
};
