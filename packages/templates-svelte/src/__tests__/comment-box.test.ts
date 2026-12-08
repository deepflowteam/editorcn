import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/svelte";
import type { JSONContent } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CommentBox } from "../comment-box";
import type { CommentBoxProps, CommentItem } from "../comment-box";
import {
  collectAuthors,
  initials,
  mapThread,
  mention,
  timeAgo,
  toggleReaction,
} from "../comment-box/utils";
import { getEditor, run } from "./helpers";

const doc = (text: string): JSONContent => ({
  content: [{ content: [{ text, type: "text" }], type: "paragraph" }],
  type: "doc",
});

const ago = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const MAYA = { id: "maya", name: "Maya Lindqvist" };
const LEO = { id: "leo", name: "Leo Fischer" };
const ME = { id: "you", name: "Sofia Martins" };

const COMMENTS: CommentItem[] = [
  {
    author: MAYA,
    content: doc("The new toolbar feels lighter."),
    createdAt: ago(180),
    id: "c1",
    reactions: [
      { count: 3, emoji: "👍" },
      { count: 1, emoji: "🎉", reacted: true },
    ],
    replies: [
      {
        author: LEO,
        content: doc("Tables are the main thing I'm missing."),
        createdAt: ago(150),
        id: "c1-r1",
      },
      {
        author: ME,
        content: doc("Same here."),
        createdAt: ago(40),
        id: "c1-r2",
      },
    ],
  },
  { author: LEO, content: doc("Agreed."), createdAt: ago(95), id: "c2" },
];

const total = () =>
  document.querySelector("section > header span")?.textContent?.trim();

const postFrom = async (index: number, text: string, label: string) => {
  const editor = await getEditor(document, index);
  await run(() => editor.chain().focus("end").insertContent(text).run());
  const buttons = screen.getAllByRole("button", { name: label });
  const submit = buttons.at(-1);
  if (!submit) {
    throw new Error(`no ${label} button`);
  }
  await fireEvent.click(submit);
};

describe("comment-box template", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the thread, the total and the composer", async () => {
    render(CommentBox, { currentUser: ME, initialComments: COMMENTS });
    await getEditor();
    expect(total()).toBe("4");
    expect(screen.getByText("Comments")).toBeTruthy();
    expect(screen.getByText("The new toolbar feels lighter.")).toBeTruthy();
    expect(screen.getByText("Agreed.")).toBeTruthy();
    // Replies start collapsed.
    expect(screen.queryByText("Same here.")).toBeNull();
    expect(screen.getByRole("button", { name: /2 replies/ })).toBeTruthy();
    expect(screen.getByText("3 hours ago")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Comment" }).hasAttribute("disabled")
    ).toBeTruthy();
  });

  it("shows the empty state", async () => {
    render(CommentBox, { title: "Discussion" });
    await getEditor();
    expect(screen.getByText("Discussion")).toBeTruthy();
    expect(screen.getByText(/No comments yet/)).toBeTruthy();
    expect(total()).toBe("0");
  });

  it("posts a comment, renders it and clears the composer", async () => {
    const onPost = vi.fn<NonNullable<CommentBoxProps["onPost"]>>();
    render(CommentBox, { currentUser: ME, initialComments: COMMENTS, onPost });
    await postFrom(0, "Ship it", "Comment");
    await waitFor(() => {
      expect(onPost).toHaveBeenCalledOnce();
    });
    expect(onPost.mock.lastCall?.[0]).toStrictEqual(doc("Ship it"));
    expect(onPost.mock.lastCall?.[1]).toBeUndefined();
    expect(total()).toBe("5");
    expect(screen.getByText("Ship it")).toBeTruthy();
    const editor = await getEditor();
    await waitFor(() => {
      expect(editor.isEmpty).toBeTruthy();
    });
  });

  it("drops an optimistic comment when onPost rejects", async () => {
    const onPost = vi
      .fn<NonNullable<CommentBoxProps["onPost"]>>()
      .mockRejectedValue(new Error("offline"));
    render(CommentBox, { initialComments: COMMENTS, onPost });
    await postFrom(0, "Lost", "Comment");
    await waitFor(() => {
      expect(onPost).toHaveBeenCalledOnce();
    });
    await waitFor(() => {
      expect(total()).toBe("4");
    });
    const rendered = [...document.querySelectorAll(".rte-static-renderer")];
    expect(rendered.some((el) => el.textContent?.includes("Lost"))).toBeFalsy();
    // The draft stays in the composer.
    const composer = await getEditor();
    expect(composer.getText()).toBe("Lost");
  });

  it("toggles reactions and reports them", async () => {
    const onReact = vi.fn<(id: string, emoji: string) => void>();
    render(CommentBox, { initialComments: COMMENTS, onReact });
    await getEditor();
    const party = screen.getByRole("button", { name: /🎉/ });
    expect(party.getAttribute("aria-pressed")).toBe("true");
    await fireEvent.click(party);
    expect(screen.queryByRole("button", { name: /🎉/ })).toBeNull();
    const thumbs = screen.getByRole("button", { name: /👍/ });
    await fireEvent.click(thumbs);
    expect(thumbs.textContent).toContain("4");
    expect(thumbs.getAttribute("aria-pressed")).toBe("true");
    await waitFor(() => {
      expect(onReact).toHaveBeenCalledTimes(2);
    });
    expect(onReact).toHaveBeenNthCalledWith(1, "c1", "🎉");
    expect(onReact).toHaveBeenNthCalledWith(2, "c1", "👍");
  });

  it("replies to a reply with a mention and opens the thread", async () => {
    const onPost = vi
      .fn<NonNullable<CommentBoxProps["onPost"]>>()
      .mockResolvedValue("server-id");
    render(CommentBox, { currentUser: ME, initialComments: COMMENTS, onPost });
    await getEditor();
    await fireEvent.click(screen.getByRole("button", { name: /2 replies/ }));
    expect(screen.getByText("Same here.")).toBeTruthy();
    const leoReply = screen
      .getByText("Tables are the main thing I'm missing.")
      .closest("li");
    if (!leoReply) {
      throw new Error("reply not found");
    }
    await fireEvent.click(
      within(leoReply).getByRole("button", { name: "Reply" })
    );
    const reply = await getEditor(leoReply);
    expect(reply.getText()).toContain("@Leo Fischer");
    expect(
      within(leoReply).getByRole("button", { name: "Cancel" })
    ).toBeTruthy();
    await run(() => reply.chain().focus("end").insertContent("thanks").run());
    const submit = within(leoReply)
      .getAllByRole("button", { name: "Reply" })
      .at(-1);
    await fireEvent.click(submit as HTMLElement);
    await waitFor(() => {
      expect(onPost).toHaveBeenCalledOnce();
    });
    expect(onPost.mock.lastCall?.[1]).toBe("c1");
    await waitFor(() => {
      expect(total()).toBe("5");
      expect(leoReply.querySelector(".ProseMirror")).toBeNull();
    });
    expect(screen.getByRole("button", { name: "Hide replies" })).toBeTruthy();
  });

  it("closes a reply box with Cancel", async () => {
    render(CommentBox, { initialComments: COMMENTS });
    await getEditor();
    await fireEvent.click(
      screen.getAllByRole("button", { name: "Reply" })[0] as HTMLElement
    );
    await getEditor(document, 1);
    expect(document.querySelectorAll(".ProseMirror")).toHaveLength(2);
    await fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(document.querySelectorAll(".ProseMirror")).toHaveLength(1);
  });

  it("only lists other people as mentionable", async () => {
    render(CommentBox, { currentUser: ME, initialComments: COMMENTS });
    await getEditor();
    expect(
      collectAuthors(COMMENTS)
        .filter((user) => user.id !== ME.id)
        .map((user) => user.id)
    ).toStrictEqual(["maya", "leo"]);
  });
});

describe("comment-box utils", () => {
  afterEach(() => {
    cleanup();
  });

  it("toggles reactions", () => {
    expect(toggleReaction([], "🚀")).toStrictEqual([
      { count: 1, emoji: "🚀", reacted: true },
    ]);
    expect(
      toggleReaction([{ count: 1, emoji: "🚀", reacted: true }], "🚀")
    ).toStrictEqual([]);
    expect(toggleReaction([{ count: 2, emoji: "👍" }], "👍")).toStrictEqual([
      { count: 3, emoji: "👍", reacted: true },
    ]);
  });

  it("maps and removes comments at both levels", () => {
    const removed = mapThread(COMMENTS, (c) => (c.id === "c1-r1" ? null : c));
    expect(removed[0]?.replies?.map((r) => r.id)).toStrictEqual(["c1-r2"]);
    const renamed = mapThread(COMMENTS, (c) =>
      c.id === "c2" ? { ...c, id: "c2b" } : c
    );
    expect(renamed.map((c) => c.id)).toStrictEqual(["c1", "c2b"]);
  });

  it("builds mention content, initials and relative times", () => {
    expect(mention(LEO).content?.[0]?.content?.[0]).toStrictEqual({
      attrs: { id: "leo", label: "Leo Fischer" },
      type: "mention",
    });
    expect(initials("Maya Lindqvist")).toBe("ML");
    expect(timeAgo(new Date().toISOString())).toBe("just now");
    expect(timeAgo(ago(120))).toBe("2 hours ago");
  });
});
