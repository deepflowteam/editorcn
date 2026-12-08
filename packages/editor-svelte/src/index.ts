import BubbleMenu from "./bubble-menu/bubble-menu.svelte";
import Content from "./content.svelte";
import AlignCenter from "./controls/align-center.svelte";
import AlignJustify from "./controls/align-justify.svelte";
import AlignLeft from "./controls/align-left.svelte";
import AlignRight from "./controls/align-right.svelte";
import Blockquote from "./controls/blockquote.svelte";
import Bold from "./controls/bold.svelte";
import BulletList from "./controls/bullet-list.svelte";
import ClearFormatting from "./controls/clear-formatting.svelte";
import CodeBlock from "./controls/code-block.svelte";
import Code from "./controls/code.svelte";
import Control from "./controls/control.svelte";
import H1 from "./controls/h1.svelte";
import H2 from "./controls/h2.svelte";
import H3 from "./controls/h3.svelte";
import H4 from "./controls/h4.svelte";
import H5 from "./controls/h5.svelte";
import H6 from "./controls/h6.svelte";
import Highlight from "./controls/highlight.svelte";
import Hr from "./controls/hr.svelte";
import Italic from "./controls/italic.svelte";
import LinkControl from "./controls/link-control.svelte";
import OrderedList from "./controls/ordered-list.svelte";
import Redo from "./controls/redo.svelte";
import Strikethrough from "./controls/strikethrough.svelte";
import Subscript from "./controls/subscript.svelte";
import Superscript from "./controls/superscript.svelte";
import TwitterEmbedControl from "./controls/twitter-control.svelte";
import Underline from "./controls/underline.svelte";
import Undo from "./controls/undo.svelte";
import Unlink from "./controls/unlink.svelte";
import YouTubeEmbedControl from "./controls/youtube-control.svelte";
import Footer from "./footer.svelte";
import Root from "./rich-text-editor.svelte";
import ControlsGroup from "./toolbar/controls-group.svelte";
import Toolbar from "./toolbar/toolbar.svelte";

/**
 * The editor's parts, used as `<RichTextEditor.Root>`,
 * `<RichTextEditor.Toolbar>`, `<RichTextEditor.Bold />` and so on.
 */
export const RichTextEditor = {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Blockquote,
  Bold,
  BubbleMenu,
  BulletList,
  ClearFormatting,
  Code,
  CodeBlock,
  Content,
  Control,
  ControlsGroup,
  Footer,
  H1,
  H2,
  H3,
  H4,
  H5,
  H6,
  Highlight,
  Hr,
  Italic,
  Link: LinkControl,
  OrderedList,
  Redo,
  Root,
  Strikethrough,
  Subscript,
  Superscript,
  Toolbar,
  TwitterEmbed: TwitterEmbedControl,
  Underline,
  Undo,
  Unlink,
  YouTubeEmbed: YouTubeEmbedControl,
};

export { createEditor, useEditorState } from "./core/editor.svelte";
export type { EditorRef, EditorStateRef } from "./core/editor.svelte";
export {
  getRichTextEditorContext,
  type RichTextEditorContextValue,
} from "./core/context";
export type {
  RichTextEditorFooterProps,
  RichTextEditorPreset,
  RichTextEditorProps,
  RichTextEditorVariant,
  WordCountInfo,
} from "./core/types";
export type { RichTextEditorLabels } from "./core/labels";
export { DEFAULT_LABELS } from "./core/labels";
export type { IconComponent, RichTextEditorIcons } from "./icons/icon-types";
export { DEFAULT_ICONS } from "./icons/icons";
export { DEFAULT_LANGUAGE_ICONS } from "./icons/language-icons";
export { Link } from "./extensions/link";
export { TwitterEmbed } from "./controls/twitter-embed";
export { YouTubeEmbed } from "./controls/youtube-embed";
