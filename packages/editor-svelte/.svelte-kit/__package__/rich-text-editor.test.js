import { act, cleanup, fireEvent, render, waitFor, } from "@testing-library/svelte";
import { CharacterCount } from "@tiptap/extension-character-count";
import { afterEach, describe, expect, it } from "vitest";
import Harness from "./__tests__/editor-harness.svelte";
import TestIcon from "./__tests__/test-icon.svelte";
/** Renders the harness and waits until `Content` has mounted the view. */
const renderEditor = async (props = {}) => {
    const view = render(Harness, { props });
    await waitFor(() => {
        expect(view.container.querySelector(".rte-content .ProseMirror")).not.toBeNull();
    });
    const editor = view.component.getEditor();
    if (!editor) {
        throw new Error("editor was not created");
    }
    return { ...view, editor };
};
const control = (container, label) => {
    const button = container.querySelector(`button[aria-label="${label}"]`);
    if (!button) {
        throw new Error(`control "${label}" not found`);
    }
    return button;
};
/** Runs editor commands and lets Svelte flush the resulting state. */
const run = (fn) => act(() => {
    fn();
});
const prose = (container) => container.querySelector(".ProseMirror");
describe("RichTextEditor mounting", () => {
    afterEach(() => {
        cleanup();
    });
    it("mounts the ProseMirror view inside the content element", async () => {
        const { container, editor } = await renderEditor();
        const view = prose(container);
        expect(view?.parentElement?.classList.contains("rte-content")).toBeTruthy();
        expect(view?.getAttribute("contenteditable")).toBe("true");
        expect(view?.textContent).toBe("Hello world");
        expect(editor.isDestroyed).toBeFalsy();
    });
    it("enables the toolbar controls once the view is mounted", async () => {
        const { container } = await renderEditor();
        for (const label of [
            "Bold",
            "Italic",
            "Heading 1",
            "Heading 2",
            "Bullet list",
        ]) {
            expect(control(container, label).disabled).toBeFalsy();
        }
    });
    it("starts with undo and redo disabled", async () => {
        const { container } = await renderEditor();
        expect(control(container, "Undo").disabled).toBeTruthy();
        expect(control(container, "Redo").disabled).toBeTruthy();
    });
    it("destroys the editor when the component unmounts", async () => {
        const { editor, unmount } = await renderEditor();
        unmount();
        expect(editor.isDestroyed).toBeTruthy();
    });
});
describe("RichTextEditor command controls", () => {
    afterEach(() => {
        cleanup();
    });
    it("toggles bold on the selection and reflects it in the control", async () => {
        const { container, editor } = await renderEditor();
        const bold = control(container, "Bold");
        expect(bold.dataset.state).toBe("off");
        expect(bold.getAttribute("aria-pressed")).toBe("false");
        await run(() => editor.commands.selectAll());
        await fireEvent.click(bold);
        expect(prose(container)?.querySelector("strong")?.textContent).toBe("Hello world");
        expect(editor.isActive("bold")).toBeTruthy();
        expect(bold.dataset.state).toBe("on");
        expect(bold.getAttribute("aria-pressed")).toBe("true");
        await fireEvent.click(bold);
        expect(prose(container)?.querySelector("strong")).toBeNull();
        expect(bold.dataset.state).toBe("off");
    });
    it("applies bold to a partial selection only", async () => {
        const { container, editor } = await renderEditor();
        // "Hello" spans positions 1..6 inside the first paragraph.
        await run(() => editor.commands.setTextSelection({ from: 1, to: 6 }));
        await fireEvent.click(control(container, "Bold"));
        expect(editor.getHTML()).toBe("<p><strong>Hello</strong> world</p>");
    });
    it("enables undo after a change, and redo after undoing it", async () => {
        const { container, editor } = await renderEditor();
        await run(() => editor.commands.selectAll());
        await fireEvent.click(control(container, "Bold"));
        const undo = control(container, "Undo");
        const redo = control(container, "Redo");
        expect(undo.disabled).toBeFalsy();
        expect(redo.disabled).toBeTruthy();
        await fireEvent.click(undo);
        expect(prose(container)?.querySelector("strong")).toBeNull();
        expect(redo.disabled).toBeFalsy();
    });
    it("prevents the default mousedown so the editor keeps its selection", async () => {
        const { container } = await renderEditor();
        const event = new MouseEvent("mousedown", {
            bubbles: true,
            cancelable: true,
        });
        control(container, "Bold").dispatchEvent(event);
        expect(event.defaultPrevented).toBeTruthy();
    });
});
describe("RichTextEditor active state", () => {
    afterEach(() => {
        cleanup();
    });
    it("presses the heading control matching the block at the cursor", async () => {
        const { container, editor } = await renderEditor({
            content: "<h2>Title</h2><p>Body</p>",
        });
        const h1 = control(container, "Heading 1");
        const h2 = control(container, "Heading 2");
        // Inside "Title" (the h2 starts at 0, its text at 1).
        await run(() => editor.commands.setTextSelection(3));
        expect(h2.dataset.state).toBe("on");
        expect(h1.dataset.state).toBe("off");
        // Inside "Body" (the paragraph's text starts at 8).
        await run(() => editor.commands.setTextSelection(10));
        expect(h2.dataset.state).toBe("off");
        expect(h1.dataset.state).toBe("off");
    });
    it("turns the block at the cursor into a heading", async () => {
        const { container, editor } = await renderEditor({
            content: "<h2>Title</h2><p>Body</p>",
        });
        await run(() => editor.commands.setTextSelection(10));
        const h1 = control(container, "Heading 1");
        await fireEvent.click(h1);
        // StarterKit's trailing-node extension may append an empty paragraph.
        expect(editor.getHTML()).toMatch(/^<h2>Title<\/h2><h1>Body<\/h1>/);
        expect(h1.dataset.state).toBe("on");
    });
});
describe("RichTextEditor editable", () => {
    afterEach(() => {
        cleanup();
    });
    it("hides the toolbar and makes the content read-only when editable is false", async () => {
        const { container, editor } = await renderEditor({ editable: false });
        expect(container.querySelector(".rte-toolbar")).toBeNull();
        expect(container.querySelector("button[aria-label]")).toBeNull();
        expect(editor.isEditable).toBeFalsy();
        await waitFor(() => {
            expect(prose(container)?.getAttribute("contenteditable")).toBe("false");
        });
    });
    it("follows changes to the editable prop", async () => {
        const { container, editor, rerender } = await renderEditor();
        expect(editor.isEditable).toBeTruthy();
        await rerender({ editable: false });
        expect(container.querySelector(".rte-toolbar")).toBeNull();
        expect(editor.isEditable).toBeFalsy();
        expect(prose(container)?.getAttribute("contenteditable")).toBe("false");
        await rerender({ editable: true });
        expect(container.querySelector(".rte-toolbar")).not.toBeNull();
        expect(editor.isEditable).toBeTruthy();
        expect(prose(container)?.getAttribute("contenteditable")).toBe("true");
    });
});
describe("RichTextEditor labels and icons", () => {
    afterEach(() => {
        cleanup();
    });
    it("uses custom labels for aria-label", async () => {
        const { container } = await renderEditor({
            labels: { boldControlLabel: "Fett", h2ControlLabel: "Überschrift 2" },
        });
        expect(container.querySelector('button[aria-label="Bold"]')).toBeNull();
        expect(control(container, "Fett")).toBeTruthy();
        expect(control(container, "Überschrift 2")).toBeTruthy();
        // Labels that were not overridden keep their defaults.
        expect(control(container, "Italic")).toBeTruthy();
    });
    it("renders a custom icon component with the editor icon class", async () => {
        const { container } = await renderEditor({
            icons: { boldControlIcon: TestIcon },
        });
        const icon = control(container, "Bold").querySelector('[data-testid="custom-icon"]');
        expect(icon).not.toBeNull();
        expect(icon?.getAttribute("class")).toContain("rte-editor-icon");
        // Other controls keep the default icons.
        expect(control(container, "Italic").querySelector('[data-testid="custom-icon"]')).toBeNull();
        expect(control(container, "Italic").querySelector("svg")).not.toBeNull();
    });
});
const counts = (container) => [...container.querySelectorAll(".rte-footer-word-count-number")].map((node) => node.textContent?.trim());
describe("RichTextEditor footer", () => {
    afterEach(() => {
        cleanup();
    });
    it("renders nothing without showWordCount or children", async () => {
        const { container } = await renderEditor({ extensions: [CharacterCount] });
        expect(container.querySelector(".rte-footer")).toBeNull();
    });
    it("shows word and character counts and updates them on change", async () => {
        const { container, editor } = await renderEditor({
            content: "<p>Hello brave new world</p>",
            extensions: [CharacterCount],
            showWordCount: true,
        });
        // The count is scheduled on the next animation frame.
        await waitFor(() => {
            expect(counts(container)).toStrictEqual(["4", "21"]);
        });
        expect(container.querySelector(".rte-footer-word-count")?.textContent).toMatch(/4\s*words\s*21\s*characters/);
        await run(() => editor.commands.insertContentAt(editor.state.doc.content.size - 1, " again"));
        await waitFor(() => {
            expect(counts(container)).toStrictEqual(["5", "27"]);
        });
    });
});
describe("preset slots", () => {
    afterEach(() => {
        cleanup();
    });
    const PRESET_SLOT = /(^|\s)ec-[a-z0-9-]+/;
    it("are replaced by preset classes in every rendered class attribute", async () => {
        const { baseElement } = await renderEditor({
            extensions: [CharacterCount],
            showWordCount: true,
        });
        await waitFor(() => {
            expect(baseElement.querySelector(".rte-footer-word-count")).not.toBeNull();
        });
        const classes = [...baseElement.querySelectorAll("[class]")].map((element) => element.getAttribute("class") ?? "");
        // Sanity check: the toolbar, controls, content and footer all rendered.
        for (const name of [
            "rte-root",
            "rte-toolbar",
            "rte-control-button",
            "rte-content",
            "rte-footer",
        ]) {
            expect(classes.some((value) => value.split(/\s+/).includes(name))).toBeTruthy();
        }
        expect(classes.filter((value) => PRESET_SLOT.test(value))).toStrictEqual([]);
    });
    it("are replaced in the link popover (button, input, popover content)", async () => {
        const { baseElement, container } = await renderEditor();
        await fireEvent.click(control(container, "Link"));
        await waitFor(() => {
            expect(baseElement.querySelector(".rte-link-editor")).not.toBeNull();
        });
        const classes = [...baseElement.querySelectorAll("[class]")].map((element) => element.getAttribute("class") ?? "");
        for (const name of ["rte-link-editor-input", "rte-link-editor-save"]) {
            expect(classes.some((value) => value.split(/\s+/).includes(name))).toBeTruthy();
        }
        expect(classes.filter((value) => PRESET_SLOT.test(value))).toStrictEqual([]);
    });
    it("are replaced for the compact variant too", async () => {
        const { baseElement } = await renderEditor({ variant: "compact" });
        const classes = [...baseElement.querySelectorAll("[class]")].map((element) => element.getAttribute("class") ?? "");
        expect(classes.filter((value) => PRESET_SLOT.test(value))).toStrictEqual([]);
    });
});
describe("RichTextEditor link control", () => {
    afterEach(() => {
        cleanup();
    });
    it("opens the link editor and sets a link on the selection", async () => {
        const { baseElement, container, editor } = await renderEditor();
        await run(() => editor.commands.setTextSelection({ from: 1, to: 6 }));
        const link = control(container, "Link");
        await fireEvent.click(link);
        const input = await waitFor(() => {
            const element = baseElement.querySelector('input[aria-label="Enter URL"]');
            expect(element).not.toBeNull();
            return element;
        });
        await fireEvent.input(input, { target: { value: "https://example.com" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        const anchor = prose(container)?.querySelector("a");
        expect(anchor?.getAttribute("href")).toBe("https://example.com");
        expect(anchor?.textContent).toBe("Hello");
        await waitFor(() => {
            expect(baseElement.querySelector('input[aria-label="Enter URL"]')).toBeNull();
        });
        expect(link.dataset.state).toBe("on");
    });
});
