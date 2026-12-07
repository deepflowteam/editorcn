import { autoUpdate, computePosition, flip, offset, shift, } from "@floating-ui/dom";
import { posToDOMRect } from "@tiptap/core";
import { mount, unmount } from "svelte";
import { chainFocus } from "../../core/commands";
import { editorContexts } from "../../core/editor-contexts";
import { Heading1, Heading2, Heading3 } from "../../icons/icons";
import SuggestionList from "./suggestion-list.svelte";
export const defaultSlashCommandItems = [
    {
        command: ({ editor, range }) => {
            chainFocus(editor)
                .deleteRange(range)
                .toggleNode("paragraph", "paragraph")
                .run();
        },
        description: "Just start typing with plain text.",
        id: "text",
        keywords: ["p", "paragraph"],
        title: "Text",
    },
    {
        command: ({ editor, range }) => {
            chainFocus(editor)
                .deleteRange(range)
                .setNode("heading", { level: 1 })
                .run();
        },
        description: "Big section heading.",
        icon: Heading1,
        id: "h1",
        keywords: ["title", "big", "large", "heading"],
        title: "Heading 1",
    },
    {
        command: ({ editor, range }) => {
            chainFocus(editor)
                .deleteRange(range)
                .setNode("heading", { level: 2 })
                .run();
        },
        description: "Medium section heading.",
        icon: Heading2,
        id: "h2",
        keywords: ["subtitle", "medium", "heading"],
        title: "Heading 2",
    },
    {
        command: ({ editor, range }) => {
            chainFocus(editor)
                .deleteRange(range)
                .setNode("heading", { level: 3 })
                .run();
        },
        description: "Small section heading.",
        icon: Heading3,
        id: "h3",
        keywords: ["subtitle", "small", "heading"],
        title: "Heading 3",
    },
    {
        command: ({ editor, range }) => {
            chainFocus(editor).deleteRange(range).toggleBulletList().run();
        },
        description: "Create a simple bullet list.",
        id: "bulletList",
        keywords: ["unordered", "list", "bullet"],
        title: "Bullet List",
    },
    {
        command: ({ editor, range }) => {
            chainFocus(editor).deleteRange(range).toggleOrderedList().run();
        },
        description: "Create a list with numbering.",
        id: "orderedList",
        keywords: ["ordered", "list"],
        title: "Numbered List",
    },
    {
        command: ({ editor, range }) => {
            chainFocus(editor).deleteRange(range).toggleTaskList().run();
        },
        description: "Create a task list with checkboxes.",
        id: "taskList",
        keywords: ["task", "todo", "checkbox"],
        title: "Task List",
    },
    {
        command: ({ editor, range }) => chainFocus(editor)
            .deleteRange(range)
            .toggleNode("paragraph", "paragraph")
            .toggleBlockquote()
            .run(),
        description: "Capture a quote.",
        id: "blockquote",
        keywords: ["blockquote"],
        title: "Quote",
    },
    {
        command: ({ editor, range }) => chainFocus(editor)
            .deleteRange(range)
            .toggleCodeBlock({ language: "plaintext" })
            .run(),
        description: "Capture a code snippet.",
        id: "codeBlock",
        keywords: ["codeblock"],
        title: "Code",
    },
    {
        command: ({ editor, range }) => chainFocus(editor).deleteRange(range).setHorizontalRule().run(),
        description: "Create a horizontal divider.",
        id: "divider",
        keywords: ["divider"],
        title: "Divider",
    },
];
const getVirtualElement = (editor) => ({
    contextElement: editor.view.dom,
    getBoundingClientRect: () => posToDOMRect(editor.view, editor.state.selection.from, editor.state.selection.to),
});
const updatePosition = async (editor, element) => {
    const { x, y, strategy: posStrategy, } = await computePosition(getVirtualElement(editor), element, {
        middleware: [offset(4), flip({ padding: 8 }), shift({ padding: 8 })],
        placement: "bottom-start",
        strategy: "absolute",
    });
    element.style.width = "max-content";
    element.style.position = posStrategy;
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
};
export const getSlashCommandSuggestion = (customItems) => {
    const items = customItems
        ? [
            ...customItems,
            ...defaultSlashCommandItems.filter((d) => !customItems.some((c) => c.id === d.id)),
        ]
        : defaultSlashCommandItems;
    return {
        items: ({ query }) => items.filter((item) => item.keywords.some((k) => k.startsWith(query.toLowerCase()))),
        render: () => {
            // Plays the part of `ReactRenderer`: the list is mounted into an element
            // appended to the body, and gets the latest suggestion props through a
            // getter over `$state.raw`.
            let element;
            let list;
            let stopAutoUpdate;
            let current = $state.raw();
            return {
                onExit() {
                    stopAutoUpdate?.();
                    if (list) {
                        void unmount(list);
                    }
                    element?.remove();
                    list = undefined;
                    element = undefined;
                },
                onKeyDown(props) {
                    if (props.event.key === "Escape") {
                        return true;
                    }
                    return list?.onKeyDown(props) ?? false;
                },
                onStart: (props) => {
                    current = props;
                    element = document.createElement("div");
                    list = mount(SuggestionList, {
                        context: editorContexts(props.editor),
                        props: {
                            get suggestion() {
                                return current;
                            },
                        },
                        target: element,
                    });
                    if (!props.clientRect) {
                        return;
                    }
                    element.style.position = "absolute";
                    element.style.zIndex = "100";
                    document.body.append(element);
                    const target = element;
                    stopAutoUpdate = autoUpdate(getVirtualElement(props.editor), target, () => updatePosition(props.editor, target));
                },
                onUpdate(props) {
                    current = props;
                    if (!(props.clientRect && element)) {
                        return;
                    }
                    updatePosition(props.editor, element);
                },
            };
        },
    };
};
