import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/svelte";
import type { JSONContent } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EmailComposer } from "../email-composer";
import type { EmailMessage } from "../email-composer";
import { getEditor, run } from "./helpers";

const BODY: JSONContent = {
  content: [
    { content: [{ text: "Hi Maya", type: "text" }], type: "paragraph" },
  ],
  type: "doc",
};

const input = (name: string) => {
  const element = document.querySelector<HTMLInputElement>(
    `input[name="${name}"]`
  );
  if (!element) {
    throw new Error(`input ${name} not found`);
  }
  return element;
};

const sendButton = () => screen.getByRole("button", { name: /send/i });

describe("email-composer template", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the title, fields, toolbar and body", async () => {
    render(EmailComposer, {
      initialContent: BODY,
      initialSubject: "Trial",
      initialTo: "maya@example.com",
    });
    const editor = await getEditor();
    expect(screen.getByRole("form", { name: "New message" })).toBeTruthy();
    expect(input("to").value).toBe("maya@example.com");
    expect(input("subject").value).toBe("Trial");
    expect(editor.getText()).toBe("Hi Maya");
    for (const label of [
      "Bold",
      "Italic",
      "Underline",
      "Link",
      "Bullet list",
      "Ordered list",
    ]) {
      expect(screen.getByRole("button", { name: label })).toBeTruthy();
    }
  });

  it("enables Send once there is a recipient and a body", async () => {
    render(EmailComposer, {});
    const editor = await getEditor();
    expect(sendButton().hasAttribute("disabled")).toBeTruthy();
    await fireEvent.input(input("to"), { target: { value: "a@b.co" } });
    expect(sendButton().hasAttribute("disabled")).toBeTruthy();
    await run(() => editor.commands.insertContent("Hello"));
    expect(sendButton().hasAttribute("disabled")).toBeFalsy();
  });

  it("sends the message and resets the form", async () => {
    const onSend = vi.fn<(message: EmailMessage) => void>();
    render(EmailComposer, {
      initialContent: BODY,
      initialTo: "a@b.co",
      onSend,
    });
    const editor = await getEditor();
    await waitFor(() => {
      expect(sendButton().hasAttribute("disabled")).toBeFalsy();
    });
    await fireEvent.input(input("subject"), { target: { value: " Hello " } });
    await run(() => editor.chain().focus("end").insertContent("!").run());
    await fireEvent.submit(input("to").form as HTMLFormElement);
    await waitFor(() => {
      expect(onSend).toHaveBeenCalledOnce();
    });
    const [message] = onSend.mock.calls[0] ?? [];
    expect(message?.to).toBe("a@b.co");
    expect(message?.subject).toBe("Hello");
    expect(JSON.stringify(message?.content)).toContain("Hi Maya!");
    await waitFor(() => {
      expect(input("subject").value).toBe("");
      expect(editor.getText()).toBe("Hi Maya");
    });
  });

  it("sends with Mod+Enter in the body", async () => {
    const onSend = vi.fn<(message: EmailMessage) => void>();
    render(EmailComposer, {
      initialContent: BODY,
      initialTo: "a@b.co",
      onSend,
    });
    const editor = await getEditor();
    await waitFor(() => {
      expect(sendButton().hasAttribute("disabled")).toBeFalsy();
    });
    await fireEvent.keyDown(editor.view.dom, { ctrlKey: true, key: "Enter" });
    await waitFor(() => {
      expect(onSend).toHaveBeenCalledOnce();
    });
  });

  it("keeps the draft and shows an error when sending fails", async () => {
    const onSend = vi
      .fn<(message: EmailMessage) => Promise<void>>()
      .mockRejectedValue(new Error("offline"));
    render(EmailComposer, {
      initialContent: BODY,
      initialSubject: "Keep me",
      initialTo: "a@b.co",
      onSend,
    });
    await getEditor();
    await waitFor(() => {
      expect(sendButton().hasAttribute("disabled")).toBeFalsy();
    });
    await fireEvent.submit(input("to").form as HTMLFormElement);
    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toContain("Couldn’t send");
    });
    expect(input("subject").value).toBe("Keep me");
  });

  it("discards the draft", async () => {
    const onDiscard = vi.fn<() => void>();
    render(EmailComposer, { initialTo: "a@b.co", onDiscard });
    const editor = await getEditor();
    await fireEvent.input(input("to"), { target: { value: "other@b.co" } });
    await run(() => editor.commands.insertContent("Draft"));
    await fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(onDiscard).toHaveBeenCalledOnce();
    expect(input("to").value).toBe("a@b.co");
    expect(editor.isEmpty).toBeTruthy();
  });
});
