import { Extension } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import { Suggestion } from "@tiptap/suggestion";
export const slashCommandPluginKey = new PluginKey("slashCommand");
export const SlashCommand = Extension.create({
    addOptions() {
        return {
            suggestion: {
                allow: ({ editor }) => {
                    if (editor.isActive("codeBlock")) {
                        return false;
                    }
                    return true;
                },
                char: "/",
                command: ({ editor, range, props }) => {
                    props.command({ editor, range });
                },
                pluginKey: slashCommandPluginKey,
            },
        };
    },
    addProseMirrorPlugins() {
        return [
            Suggestion({
                editor: this.editor,
                ...this.options.suggestion,
            }),
        ];
    },
    name: "slashCommand",
});
