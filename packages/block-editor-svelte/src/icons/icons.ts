import AlignCenter from "@lucide/svelte/icons/align-center";
import AlignLeft from "@lucide/svelte/icons/align-left";
import AlignRight from "@lucide/svelte/icons/align-right";
import Bold from "@lucide/svelte/icons/bold";
import Braces from "@lucide/svelte/icons/braces";
import Check from "@lucide/svelte/icons/check";
import ChevronRight from "@lucide/svelte/icons/chevron-right";
import Code from "@lucide/svelte/icons/code";
import Copy from "@lucide/svelte/icons/copy";
import FileDown from "@lucide/svelte/icons/file-down";
import FileText from "@lucide/svelte/icons/file-text";
import FileUp from "@lucide/svelte/icons/file-up";
import GripVertical from "@lucide/svelte/icons/grip-vertical";
import Heading from "@lucide/svelte/icons/heading";
import Heading1 from "@lucide/svelte/icons/heading-1";
import Heading2 from "@lucide/svelte/icons/heading-2";
import Heading3 from "@lucide/svelte/icons/heading-3";
import Image from "@lucide/svelte/icons/image";
import Italic from "@lucide/svelte/icons/italic";
import Link from "@lucide/svelte/icons/link";
import Link2Off from "@lucide/svelte/icons/link-2-off";
import List from "@lucide/svelte/icons/list";
import ListOrdered from "@lucide/svelte/icons/list-ordered";
import ListTodo from "@lucide/svelte/icons/list-todo";
import MessageSquareWarning from "@lucide/svelte/icons/message-square-warning";
import Minus from "@lucide/svelte/icons/minus";
import Plus from "@lucide/svelte/icons/plus";
import Search from "@lucide/svelte/icons/search";
import SquareCode from "@lucide/svelte/icons/square-code";
import Strikethrough from "@lucide/svelte/icons/strikethrough";
import Table from "@lucide/svelte/icons/table";
import TextQuote from "@lucide/svelte/icons/text-quote";
import Trash2 from "@lucide/svelte/icons/trash-2";
import Type from "@lucide/svelte/icons/type";
import Underline from "@lucide/svelte/icons/underline";

import DropdownArrowIcon from "./dropdown-arrow-icon.svelte";
import type { BlockEditorIcons } from "./icon-types";
import { DEFAULT_LANGUAGE_ICONS } from "./language-icons";

export { Heading1, Heading2, Heading3, Plus as AddBlockIcon };

export const DEFAULT_ICONS: BlockEditorIcons = {
  alignCenterIcon: AlignCenter,
  alignLeftIcon: AlignLeft,
  alignRightIcon: AlignRight,
  boldIcon: Bold,
  checkIcon: Check,
  codeBlockLanguageIcon: Braces,
  codeIcon: Code,
  copyIcon: Copy,
  deleteIcon: Trash2,
  dragHandleIcon: GripVertical,
  dropdownArrowIcon: DropdownArrowIcon,
  fallbackIcon: FileText,
  italicIcon: Italic,
  languageIcons: DEFAULT_LANGUAGE_ICONS,
  linkIcon: Link,
  searchIcon: Search,
  slashBlockquoteIcon: TextQuote,
  slashBulletListIcon: List,
  slashCalloutIcon: MessageSquareWarning,
  slashCodeBlockIcon: SquareCode,
  slashDividerIcon: Minus,
  slashExportMarkdownIcon: FileDown,
  slashHeadingIcon: Heading,
  slashImageIcon: Image,
  slashImportMarkdownIcon: FileUp,
  slashOrderedListIcon: ListOrdered,
  slashTableIcon: Table,
  slashTaskListIcon: ListTodo,
  slashTextIcon: Type,
  slashToggleIcon: ChevronRight,
  strikethroughIcon: Strikethrough,
  underlineIcon: Underline,
  unlinkIcon: Link2Off,
};
