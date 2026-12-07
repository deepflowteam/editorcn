import type { Editor } from "@tiptap/core";
export interface BubbleMenuProps {
    editor: Editor | null;
}
declare const BubbleMenu: import("svelte").Component<BubbleMenuProps, {}, "">;
type BubbleMenu = ReturnType<typeof BubbleMenu>;
export default BubbleMenu;
