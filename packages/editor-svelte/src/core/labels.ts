export interface RichTextEditorLabels {
  boldControlLabel: string;
  italicControlLabel: string;
  underlineControlLabel: string;
  strikeControlLabel: string;
  clearFormattingControlLabel: string;
  codeControlLabel: string;
  codeBlockControlLabel: string;
  h1ControlLabel: string;
  h2ControlLabel: string;
  h3ControlLabel: string;
  h4ControlLabel: string;
  h5ControlLabel: string;
  h6ControlLabel: string;
  bulletListControlLabel: string;
  orderedListControlLabel: string;
  blockquoteControlLabel: string;
  hrControlLabel: string;
  linkControlLabel: string;
  unlinkControlLabel: string;
  undoControlLabel: string;
  redoControlLabel: string;
  alignLeftControlLabel: string;
  alignCenterControlLabel: string;
  alignRightControlLabel: string;
  alignJustifyControlLabel: string;
  highlightControlLabel: string;
  subscriptControlLabel: string;
  superscriptControlLabel: string;
  tasksControlLabel: string;
  tasksSinkLabel: string;
  tasksLiftLabel: string;
  sourceCodeControlLabel: string;
  // link editor
  linkEditorInputLabel: string;
  linkEditorInputPlaceholder: string;
  linkEditorExternalLink: string;
  linkEditorInternalLink: string;
  linkEditorSave: string;
  // dialogs (YouTube, Tweet)
  dialogCloseLabel: string;
  dialogCancelLabel: string;
  dialogInsertLabel: string;
  youtubeControlLabel: string;
  youtubeDialogDescription: string;
  youtubeInputPlaceholder: string;
  youtubeVideoTitle: string;
  twitterControlLabel: string;
  twitterDialogDescription: string;
  twitterInputPlaceholder: string;
  twitterInvalidUrl: string;
  tweetLoading: string;
  tweetLoadError: string;
  tweetRetry: string;
  // embed toolbar (resizable node view)
  embedAlignLeftLabel: string;
  embedAlignCenterLabel: string;
  embedAlignRightLabel: string;
  embedEditUrlLabel: string;
  embedOpenInYouTubeLabel: string;
  embedDeleteLabel: string;
  embedUrlPlaceholder: string;
  embedSaveLabel: string;
  embedCancelLabel: string;
  // bubble menu color selector
  colorControlLabel: string;
  colorRecentLabel: string;
  colorTextLabel: string;
  colorHighlightLabel: string;
  colorForeground: string;
  colorRed: string;
  colorOrange: string;
  colorAmber: string;
  colorYellow: string;
  colorGreen: string;
  colorTeal: string;
  colorCyan: string;
  colorSky: string;
  colorBlue: string;
  colorIndigo: string;
  colorViolet: string;
  colorPurple: string;
  colorPink: string;
}

export const DEFAULT_LABELS: RichTextEditorLabels = {
  alignCenterControlLabel: "Align center",
  alignJustifyControlLabel: "Align justify",
  alignLeftControlLabel: "Align left",
  alignRightControlLabel: "Align right",
  blockquoteControlLabel: "Blockquote",
  boldControlLabel: "Bold",
  bulletListControlLabel: "Bullet list",
  clearFormattingControlLabel: "Clear formatting",
  codeBlockControlLabel: "Code block",
  codeControlLabel: "Code",
  colorAmber: "Amber",
  colorBlue: "Blue",
  colorControlLabel: "Text color",
  colorCyan: "Cyan",
  colorForeground: "Foreground",
  colorGreen: "Green",
  colorHighlightLabel: "Highlight Color",
  colorIndigo: "Indigo",
  colorOrange: "Orange",
  colorPink: "Pink",
  colorPurple: "Purple",
  colorRecentLabel: "Recently Used",
  colorRed: "Red",
  colorSky: "Sky",
  colorTeal: "Teal",
  colorTextLabel: "Text Color",
  colorViolet: "Violet",
  colorYellow: "Yellow",
  dialogCancelLabel: "Cancel",
  dialogCloseLabel: "Close",
  dialogInsertLabel: "Insert",
  embedAlignCenterLabel: "Align Center",
  embedAlignLeftLabel: "Align Left",
  embedAlignRightLabel: "Align Right",
  embedCancelLabel: "Cancel",
  embedDeleteLabel: "Delete Embed",
  embedEditUrlLabel: "Edit URL",
  embedOpenInYouTubeLabel: "Open video in YouTube",
  embedSaveLabel: "Save",
  embedUrlPlaceholder: "Paste YouTube URL or video ID...",
  h1ControlLabel: "Heading 1",
  h2ControlLabel: "Heading 2",
  h3ControlLabel: "Heading 3",
  h4ControlLabel: "Heading 4",
  h5ControlLabel: "Heading 5",
  h6ControlLabel: "Heading 6",
  highlightControlLabel: "Highlight",
  hrControlLabel: "Horizontal rule",
  italicControlLabel: "Italic",
  linkControlLabel: "Link",
  linkEditorExternalLink: "Open in new tab",
  linkEditorInputLabel: "Enter URL",
  linkEditorInputPlaceholder: "https://example.com",
  linkEditorInternalLink: "Open in same tab",
  linkEditorSave: "Save",
  orderedListControlLabel: "Ordered list",
  redoControlLabel: "Redo",
  sourceCodeControlLabel: "Source code",
  strikeControlLabel: "Strikethrough",
  subscriptControlLabel: "Subscript",
  superscriptControlLabel: "Superscript",
  tasksControlLabel: "Task list",
  tasksLiftLabel: "Increase task level",
  tasksSinkLabel: "Decrease task level",
  tweetLoadError: "Couldn't load this tweet.",
  tweetLoading: "Loading tweet...",
  tweetRetry: "Retry",
  twitterControlLabel: "Embed Tweet",
  twitterDialogDescription: "Paste a tweet URL or ID.",
  twitterInputPlaceholder: "https://x.com/user/status/...",
  twitterInvalidUrl: "That doesn't look like a valid tweet URL or ID.",
  underlineControlLabel: "Underline",
  undoControlLabel: "Undo",
  unlinkControlLabel: "Remove link",
  youtubeControlLabel: "Embed YouTube video",
  youtubeDialogDescription: "Paste a YouTube video URL or ID.",
  youtubeInputPlaceholder: "https://youtube.com/watch?v=...",
  youtubeVideoTitle: "YouTube video",
};
