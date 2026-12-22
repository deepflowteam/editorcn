import { getYjsProviderForRoom } from "@liveblocks/yjs";
import { Extension } from "@tiptap/core";
import type { Content, Editor } from "@tiptap/core";
import { Collaboration } from "@tiptap/extension-collaboration";
import { CollaborationCaret } from "@tiptap/extension-collaboration-caret";
import type { CollaborationCaretOptions } from "@tiptap/extension-collaboration-caret";
import { untrack } from "svelte";

import { createCaretActivity } from "./carets";
import { useCollaborationRoom } from "./context";
import { toPresenceUser } from "./user";
import type { CollaborationUser } from "./user";

export interface CollaborationOptions {
  field?: string;
  initialContent?: Content;
  user: CollaborationUser;
}

type Provider = ReturnType<typeof getYjsProviderForRoom>;

const DEFAULT_FIELD = "default";

const fillEmptyRoom = (
  editor: Editor,
  provider: Provider,
  content: Content,
  field: string
) => {
  const doc = provider.getYDoc();
  // The same marker as the React extension, so both can share a room.
  const marker =
    field === DEFAULT_FIELD ? "hasContentSet" : `hasContentSet:${field}`;
  const apply = () => {
    const config = doc.getMap("liveblocks_config");
    if (
      editor.isDestroyed ||
      config.get(marker) ||
      doc.getXmlFragment(field).length > 0
    ) {
      return;
    }
    if (
      editor.commands.setContent(content) &&
      doc.getXmlFragment(field).length > 0
    ) {
      config.set(marker, true);
    }
  };
  if (provider.synced) {
    apply();
    return;
  }
  const onSync = (synced: boolean) => {
    if (synced) {
      provider.off("sync", onSync);
      apply();
    }
  };
  provider.on("sync", onSync);
  return () => provider.off("sync", onSync);
};

/**
 * The extension that connects an editor to the surrounding
 * `CollaborationRoom`. Call it during component init and add the result to the
 * editor's extensions, with StarterKit's `undoRedo` turned off.
 *
 * Pass a function to keep the name and colour in step with props. `field` and
 * `initialContent` are read once.
 */
export const useCollaboration = (
  options: CollaborationOptions | (() => CollaborationOptions)
) => {
  const read = typeof options === "function" ? options : () => options;
  const room = useCollaborationRoom();
  const provider = getYjsProviderForRoom(room);
  const carets = createCaretActivity();
  const { field = DEFAULT_FIELD, initialContent } = untrack(read);
  const cleanups: (() => void)[] = [];
  let session: Editor | null = null;

  // Names from an auth endpoint win over the `user` option.
  const caretUser = () => {
    const { color, name } = untrack(read).user;
    const info = room.getSelf()?.info;
    return info ? { color: info.color, name: info.name } : { color, name };
  };

  const applyUser = () => {
    if (session && !session.isDestroyed) {
      session.commands.updateUser(caretUser());
    }
  };

  $effect(() => {
    const { avatar, color, name } = read().user;
    untrack(() => {
      room.updatePresence({ user: toPresenceUser({ avatar, color, name }) });
      applyUser();
    });
  });

  const stop = () => {
    for (const cleanup of cleanups.splice(0)) {
      cleanup();
    }
    session = null;
  };

  return Extension.create({
    addExtensions: () => [
      Collaboration.configure({ document: provider.getYDoc(), field }),
      CollaborationCaret.configure({
        provider,
        // Called with the client id as well, which the type leaves out.
        render: carets.render as CollaborationCaretOptions["render"],
        selectionRender: carets.selectionRender,
        user: caretUser(),
      }),
    ],
    name: "collaborationSession",
    onCreate() {
      stop();
      session = this.editor;
      applyUser();
      cleanups.push(
        carets.attach(
          provider.awareness,
          provider.getYDoc(),
          this.editor.view.dom
        ),
        room.subscribe("status", applyUser)
      );
      if (initialContent !== undefined) {
        const stopFilling = fillEmptyRoom(
          this.editor,
          provider,
          initialContent,
          field
        );
        if (stopFilling) {
          cleanups.push(stopFilling);
        }
      }
    },
    onDestroy: stop,
  });
};
