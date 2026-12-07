export const isControlActive = (editor, { isActive }) => {
    if (!(editor && isActive)) {
        return false;
    }
    if ("attrs" in isActive) {
        return editor.isActive(isActive.attrs);
    }
    return editor.isActive(isActive.name, isActive.attributes);
};
export const runControl = (editor, { operation }) => {
    if (!editor || editor.isDestroyed) {
        return;
    }
    const commands = editor.chain().focus();
    commands[operation.name]?.(operation.attributes).run();
};
export const bold = {
    iconKey: "boldControlIcon",
    isActive: { name: "bold" },
    label: "boldControlLabel",
    operation: { name: "toggleBold" },
};
export const italic = {
    iconKey: "italicControlIcon",
    isActive: { name: "italic" },
    label: "italicControlLabel",
    operation: { name: "toggleItalic" },
};
export const underline = {
    iconKey: "underlineControlIcon",
    isActive: { name: "underline" },
    label: "underlineControlLabel",
    operation: { name: "toggleUnderline" },
};
export const strikethrough = {
    iconKey: "strikeControlIcon",
    isActive: { name: "strike" },
    label: "strikeControlLabel",
    operation: { name: "toggleStrike" },
};
export const clearFormatting = {
    iconKey: "clearFormattingControlIcon",
    label: "clearFormattingControlLabel",
    operation: { name: "unsetAllMarks" },
};
export const code = {
    iconKey: "codeControlIcon",
    isActive: { name: "code" },
    label: "codeControlLabel",
    operation: { name: "toggleCode" },
};
export const codeBlock = {
    iconKey: "codeBlockControlIcon",
    isActive: { name: "codeBlock" },
    label: "codeBlockControlLabel",
    operation: { name: "toggleCodeBlock" },
};
export const h1 = {
    iconKey: "h1ControlIcon",
    isActive: { attributes: { level: 1 }, name: "heading" },
    label: "h1ControlLabel",
    operation: { attributes: { level: 1 }, name: "toggleHeading" },
};
export const h2 = {
    iconKey: "h2ControlIcon",
    isActive: { attributes: { level: 2 }, name: "heading" },
    label: "h2ControlLabel",
    operation: { attributes: { level: 2 }, name: "toggleHeading" },
};
export const h3 = {
    iconKey: "h3ControlIcon",
    isActive: { attributes: { level: 3 }, name: "heading" },
    label: "h3ControlLabel",
    operation: { attributes: { level: 3 }, name: "toggleHeading" },
};
export const h4 = {
    iconKey: "h4ControlIcon",
    isActive: { attributes: { level: 4 }, name: "heading" },
    label: "h4ControlLabel",
    operation: { attributes: { level: 4 }, name: "toggleHeading" },
};
export const bulletList = {
    iconKey: "bulletListControlIcon",
    isActive: { name: "bulletList" },
    label: "bulletListControlLabel",
    operation: { name: "toggleBulletList" },
};
export const orderedList = {
    iconKey: "orderedListControlIcon",
    isActive: { name: "orderedList" },
    label: "orderedListControlLabel",
    operation: { name: "toggleOrderedList" },
};
export const blockquote = {
    iconKey: "blockquoteControlIcon",
    isActive: { name: "blockquote" },
    label: "blockquoteControlLabel",
    operation: { name: "toggleBlockquote" },
};
export const hr = {
    iconKey: "hrControlIcon",
    label: "hrControlLabel",
    operation: { name: "setHorizontalRule" },
};
export const unlink = {
    iconKey: "unlinkControlIcon",
    label: "unlinkControlLabel",
    operation: { name: "unsetLink" },
};
export const undo = {
    iconKey: "undoControlIcon",
    isDisabled: (editor) => !editor.can().undo(),
    label: "undoControlLabel",
    operation: { name: "undo" },
};
export const redo = {
    iconKey: "redoControlIcon",
    isDisabled: (editor) => !editor.can().redo(),
    label: "redoControlLabel",
    operation: { name: "redo" },
};
export const h5 = {
    iconKey: "h5ControlIcon",
    isActive: { attributes: { level: 5 }, name: "heading" },
    label: "h5ControlLabel",
    operation: { attributes: { level: 5 }, name: "toggleHeading" },
};
export const h6 = {
    iconKey: "h6ControlIcon",
    isActive: { attributes: { level: 6 }, name: "heading" },
    label: "h6ControlLabel",
    operation: { attributes: { level: 6 }, name: "toggleHeading" },
};
export const alignLeft = {
    iconKey: "alignLeftControlIcon",
    isActive: { attrs: { textAlign: "left" } },
    label: "alignLeftControlLabel",
    operation: { attributes: "left", name: "setTextAlign" },
};
export const alignCenter = {
    iconKey: "alignCenterControlIcon",
    isActive: { attrs: { textAlign: "center" } },
    label: "alignCenterControlLabel",
    operation: { attributes: "center", name: "setTextAlign" },
};
export const alignRight = {
    iconKey: "alignRightControlIcon",
    isActive: { attrs: { textAlign: "right" } },
    label: "alignRightControlLabel",
    operation: { attributes: "right", name: "setTextAlign" },
};
export const alignJustify = {
    iconKey: "alignJustifyControlIcon",
    isActive: { attrs: { textAlign: "justify" } },
    label: "alignJustifyControlLabel",
    operation: { attributes: "justify", name: "setTextAlign" },
};
export const highlight = {
    iconKey: "highlightControlIcon",
    isActive: { name: "highlight" },
    label: "highlightControlLabel",
    operation: { name: "toggleHighlight" },
};
export const subscript = {
    iconKey: "subscriptControlIcon",
    isActive: { name: "subscript" },
    label: "subscriptControlLabel",
    operation: { name: "toggleSubscript" },
};
export const superscript = {
    iconKey: "superscriptControlIcon",
    isActive: { name: "superscript" },
    label: "superscriptControlLabel",
    operation: { name: "toggleSuperscript" },
};
