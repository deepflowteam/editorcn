import type { Editor, Range } from "@tiptap/core";

import type { IconComponent } from "./icon";

export interface ToolbarComponentProps {
  class?: string;
  editor?: Editor | null;
  size?: "icon" | "icon-lg" | "icon-sm";
}

export interface SlashCommandItem {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  icon?: IconComponent;
  group?: string;
  command: (props: { editor: Editor; range: Range }) => void;
}
