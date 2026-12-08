import type { JSONContent } from "@tiptap/core";

export interface RichTextFieldProps {
  class?: string;
  defaultValue?: JSONContent;
  description?: string;
  disabled?: boolean;
  error?: string;
  id?: string;
  invalid?: boolean;
  label: string;
  maxLength?: number;
  onBlur?: () => void;
  onChange?: (value: JSONContent) => void;
  placeholder?: string;
  /** Controlled value. Use `bind:value`, or pass it with `onChange`. */
  value?: JSONContent;
}
