// Framework-free stand-ins for the editor package's `YouTubeEmbed` and
// `TwitterEmbed` (not ported to Svelte yet): same names, attributes, HTML and
// markdown specs, without the node views, commands and input rules.
import {
  createAtomBlockMarkdownSpec,
  Node,
  parseAttributes,
} from "@tiptap/core";

const numericAttributes = (text: string) => {
  const attrs = parseAttributes(text);
  for (const key of ["width", "height"]) {
    if (key in attrs) {
      attrs[key] = Number(attrs[key]);
    }
  }
  return attrs;
};

const dataAttribute = (name: string, fallback: unknown) => ({
  default: fallback,
  parseHTML: (el: HTMLElement) => el.dataset[name] ?? fallback,
  renderHTML: (attrs: Record<string, unknown>) => ({
    [`data-${name.replaceAll(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`]:
      attrs[name],
  }),
});

export const YouTubeEmbed = Node.create({
  ...createAtomBlockMarkdownSpec({
    allowedAttributes: ["src", "width", "height", "align"],
    nodeName: "youtube",
    parseAttributes: numericAttributes,
    requiredAttributes: ["src"],
  }),
  addAttributes: () => ({
    align: dataAttribute("align", "center"),
    height: dataAttribute("height", 315),
    src: dataAttribute("src", null),
    width: dataAttribute("width", 560),
  }),
  atom: true,
  group: "block",
  name: "youtube",
  parseHTML: () => [{ tag: 'div[data-type="youtube"]' }],
  renderHTML: ({ HTMLAttributes }) => [
    "div",
    { ...HTMLAttributes, "data-type": "youtube" },
  ],
});

export const TwitterEmbed = Node.create({
  ...createAtomBlockMarkdownSpec({
    allowedAttributes: ["tweetId", "width", "height", "align"],
    nodeName: "twitter",
    parseAttributes: numericAttributes,
    requiredAttributes: ["tweetId"],
  }),
  addAttributes: () => ({
    align: dataAttribute("align", "center"),
    height: dataAttribute("height", 400),
    tweetId: dataAttribute("tweetId", null),
    width: dataAttribute("width", 550),
  }),
  atom: true,
  group: "block",
  name: "twitter",
  parseHTML: () => [{ tag: 'div[data-type="twitter"]' }],
  renderHTML: ({ HTMLAttributes }) => [
    "div",
    { ...HTMLAttributes, "data-type": "twitter" },
  ],
});
