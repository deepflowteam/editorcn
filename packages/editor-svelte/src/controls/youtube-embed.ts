import {
  createAtomBlockMarkdownSpec,
  Node,
  nodeInputRule,
  parseAttributes,
} from "@tiptap/core";

import { SvelteNodeViewRenderer } from "../core/node-view.svelte";
import YouTubeNodeView from "./youtube-node-view.svelte";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    youtube: {
      setYouTubeEmbed: (src: string) => ReturnType;
    };
  }
}

export const YouTubeEmbed = Node.create({
  ...createAtomBlockMarkdownSpec({
    allowedAttributes: ["src", "width", "height", "align"],
    nodeName: "youtube",
    parseAttributes: (text) => {
      const attrs = parseAttributes(text);
      for (const key of ["width", "height"]) {
        if (key in attrs) {
          attrs[key] = Number(attrs[key]);
        }
      }
      return attrs;
    },
    requiredAttributes: ["src"],
  }),
  addAttributes() {
    return {
      align: {
        default: "center",
        parseHTML: (el: HTMLElement) => el.dataset.align || "center",
        renderHTML: (attrs: Record<string, unknown>) => ({
          "data-align": attrs.align,
        }),
      },
      height: {
        default: 315,
        parseHTML: (el: HTMLElement) =>
          el.dataset.height ? Number(el.dataset.height) : 315,
        renderHTML: (attrs: Record<string, unknown>) => ({
          "data-height": attrs.height,
        }),
      },
      src: {
        default: null,
        parseHTML: (el: HTMLElement) => el.dataset.src,
        renderHTML: (attrs: Record<string, unknown>) => ({
          "data-src": attrs.src,
        }),
      },
      width: {
        default: 560,
        parseHTML: (el: HTMLElement) =>
          el.dataset.width ? Number(el.dataset.width) : 560,
        renderHTML: (attrs: Record<string, unknown>) => ({
          "data-width": attrs.width,
        }),
      },
    };
  },
  addCommands() {
    return {
      setYouTubeEmbed:
        (src: string) =>
        ({ commands }) =>
          commands.insertContent({
            attrs: { src },
            type: "youtube",
          }),
    };
  },
  addInputRules() {
    return [
      nodeInputRule({
        find: /https?:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\/(?:watch\?v=|embed\/|shorts\/|live\/|v\/)?([a-zA-Z0-9_-]{11})/,
        getAttributes: (match: RegExpMatchArray) => ({ src: match[0] }),
        type: this.type,
      }),
    ];
  },
  addNodeView() {
    return SvelteNodeViewRenderer(YouTubeNodeView);
  },
  atom: true,
  draggable: true,
  group: "block",
  name: "youtube",
  parseHTML() {
    return [{ tag: 'div[data-type="youtube"]' }];
  },
  renderHTML({ node }: { node: { attrs: Record<string, unknown> } }) {
    return [
      "div",
      {
        "data-align": node.attrs.align,
        "data-height": node.attrs.height,
        "data-src": node.attrs.src,
        "data-type": "youtube",
        "data-width": node.attrs.width,
      },
    ];
  },
});
