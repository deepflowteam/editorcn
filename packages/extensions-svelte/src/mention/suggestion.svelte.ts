import type { SuggestionOptions, SuggestionProps } from "@tiptap/suggestion";
import { mount, unmount } from "svelte";

import { editorContexts } from "../core/editor-contexts";
import type { MentionItem } from "./index";
import MentionList from "./mention-list.svelte";
import type {
  MentionListExports,
  MentionListOptions,
  MentionListProps,
} from "./mention-list.svelte";

// Plays the part of `ReactRenderer`: the list is mounted into a detached
// element that the suggestion plugin positions (`props.mount`), and gets the
// latest suggestion props through a getter over `$state.raw`.
export const renderMentionList = (
  options: MentionListOptions
): ReturnType<NonNullable<SuggestionOptions<MentionItem>["render"]>> => {
  let component: MentionListExports | null = null;
  let unmountPopup: (() => void) | null = null;
  let current = $state.raw<SuggestionProps<MentionItem, MentionItem>>();

  return {
    onExit: ({ editor }) => {
      editor.view.dom.removeAttribute("aria-activedescendant");
      editor.view.dom.removeAttribute("aria-controls");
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
      component = mount<MentionListProps, MentionListExports>(MentionList, {
        context: editorContexts(props.editor),
        props: {
          ...options,
          get suggestion() {
            return current as SuggestionProps<MentionItem, MentionItem>;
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
