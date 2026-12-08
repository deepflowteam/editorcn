import AlignCenter from "@lucide/svelte/icons/align-center";
import AlignJustify from "@lucide/svelte/icons/align-justify";
import AlignLeft from "@lucide/svelte/icons/align-left";
import AlignRight from "@lucide/svelte/icons/align-right";
import Bold from "@lucide/svelte/icons/bold";
import Code from "@lucide/svelte/icons/code";
import Heading1 from "@lucide/svelte/icons/heading-1";
import Heading2 from "@lucide/svelte/icons/heading-2";
import Heading3 from "@lucide/svelte/icons/heading-3";
import Heading4 from "@lucide/svelte/icons/heading-4";
import Heading5 from "@lucide/svelte/icons/heading-5";
import Heading6 from "@lucide/svelte/icons/heading-6";
import Highlighter from "@lucide/svelte/icons/highlighter";
import Italic from "@lucide/svelte/icons/italic";
import Link from "@lucide/svelte/icons/link";
import Link2Off from "@lucide/svelte/icons/link-2-off";
import List from "@lucide/svelte/icons/list";
import ListOrdered from "@lucide/svelte/icons/list-ordered";
import Minus from "@lucide/svelte/icons/minus";
import Redo2 from "@lucide/svelte/icons/redo-2";
import RemoveFormatting from "@lucide/svelte/icons/remove-formatting";
import SquareCode from "@lucide/svelte/icons/square-code";
import Strikethrough from "@lucide/svelte/icons/strikethrough";
import Subscript from "@lucide/svelte/icons/subscript";
import Superscript from "@lucide/svelte/icons/superscript";
import TextQuote from "@lucide/svelte/icons/text-quote";
import Underline from "@lucide/svelte/icons/underline";
import Undo2 from "@lucide/svelte/icons/undo-2";

import type { RichTextEditorIcons } from "./icon-types";
import { DEFAULT_LANGUAGE_ICONS } from "./language-icons";

export const DEFAULT_ICONS: RichTextEditorIcons = {
  alignCenterControlIcon: AlignCenter,
  alignJustifyControlIcon: AlignJustify,
  alignLeftControlIcon: AlignLeft,
  alignRightControlIcon: AlignRight,
  blockquoteControlIcon: TextQuote,
  boldControlIcon: Bold,
  bulletListControlIcon: List,
  clearFormattingControlIcon: RemoveFormatting,
  codeBlockControlIcon: SquareCode,
  codeControlIcon: Code,
  h1ControlIcon: Heading1,
  h2ControlIcon: Heading2,
  h3ControlIcon: Heading3,
  h4ControlIcon: Heading4,
  h5ControlIcon: Heading5,
  h6ControlIcon: Heading6,
  highlightControlIcon: Highlighter,
  hrControlIcon: Minus,
  italicControlIcon: Italic,
  languageIcons: DEFAULT_LANGUAGE_ICONS,
  linkControlIcon: Link,
  orderedListControlIcon: ListOrdered,
  redoControlIcon: Redo2,
  strikeControlIcon: Strikethrough,
  subscriptControlIcon: Subscript,
  superscriptControlIcon: Superscript,
  underlineControlIcon: Underline,
  undoControlIcon: Undo2,
  unlinkControlIcon: Link2Off,
};
