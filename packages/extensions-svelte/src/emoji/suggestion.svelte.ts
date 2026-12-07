import type { SuggestionOptions, SuggestionProps } from "@tiptap/suggestion";
import { mount, unmount } from "svelte";

import { editorContexts } from "../core/editor-contexts";
import EmojiList from "./emoji-list.svelte";
import type { EmojiListExports, EmojiListProps } from "./emoji-list.svelte";
import type { EmojiEntry } from "./utils";

// Plays the part of `ReactRenderer`: the list is mounted into a detached
// element that the suggestion plugin positions (`props.mount`), and gets the
// latest suggestion props through a getter over `$state.raw`.
export const renderEmojiList = (): ReturnType<
  NonNullable<SuggestionOptions<EmojiEntry>["render"]>
> => {
  let component: EmojiListExports | null = null;
  let unmountPopup: (() => void) | null = null;
  let current = $state.raw<SuggestionProps<EmojiEntry, EmojiEntry>>();

  return {
    onExit: () => {
      unmountPopup?.();
      if (component) {
        void unmount(component);
      }
      component = null;
      unmountPopup = null;
    },
    onKeyDown: (props) => component?.onKeyDown(props) ?? false,
    onStart: (props) => {
      current = props;
      const element = document.createElement("div");
      component = mount<EmojiListProps, EmojiListExports>(EmojiList, {
        context: editorContexts(props.editor),
        props: {
          get suggestion() {
            return current as SuggestionProps<EmojiEntry, EmojiEntry>;
          },
        },
        target: element,
      });
      unmountPopup = props.mount(element);
    },
    onUpdate: (props) => {
      current = props;
    },
  };
};
