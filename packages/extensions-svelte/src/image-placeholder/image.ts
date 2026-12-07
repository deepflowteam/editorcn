import { Image as TiptapImage } from "@tiptap/extension-image";

import { SvelteNodeViewRenderer } from "../core/node-view.svelte";
import ResizableImageNode from "./image.svelte";

export const ResizableImage = TiptapImage.extend({
  addAttributes() {
    return {
      align: { default: "center" },
      alt: { default: null },
      height: { default: null },
      src: { default: null },
      title: { default: null },
      width: { default: "100%" },
    };
  },
  addNodeView: () => SvelteNodeViewRenderer(ResizableImageNode),
}).configure({ allowBase64: true });
