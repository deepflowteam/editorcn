import type { Room } from "@liveblocks/client";
import { act, cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it } from "vitest";

import Harness from "./__tests__/avatars-harness.svelte";
import {
  COLLABORATION_COLORS,
  createGuestUser,
  getInitials,
  toPresenceUser,
} from "./user";

interface Person {
  connectionId: number;
  presence: unknown;
}

/** The parts of a Liveblocks room that the avatars read. */
const createRoom = (self: unknown = {}, others: Person[] = []) => {
  const listeners = new Map<string, Set<() => void>>();
  const state = { others, self };
  const emit = (event: string) => {
    for (const listener of listeners.get(event) ?? []) {
      listener();
    }
  };
  return {
    room: {
      getOthers: () => state.others,
      getPresence: () => state.self,
      getStatus: () => "connected",
      subscribe: (event: string, listener: () => void) => {
        const set = listeners.get(event) ?? new Set();
        listeners.set(event, set.add(listener));
        return () => set.delete(listener);
      },
    } as unknown as Room,
    setOthers: (next: Person[]) => {
      state.others = next;
      emit("others");
    },
    setSelf: (next: unknown) => {
      state.self = next;
      emit("my-presence");
    },
  };
};

const person = (name: string) => ({ user: { color: "#16a34a", name } });

const withAvatar = (avatar: string) => ({
  user: { avatar, color: "#16a34a", name: "Ada Lovelace" },
});

const labels = (container: HTMLElement) =>
  [...container.querySelectorAll("li")].map((item) =>
    item.getAttribute("aria-label")
  );

describe("collaboration users", () => {
  it("builds initials from up to two words", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("grace  brewster hopper")).toBe("GB");
    expect(getInitials("Linus")).toBe("L");
  });

  it("creates guests with a palette color that carets can tint", () => {
    const guest = createGuestUser();
    expect(COLLABORATION_COLORS).toContain(guest.color);
    expect(guest.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(guest.name).toMatch(/^Guest \w+$/);
  });

  it("keeps presence JSON-safe", () => {
    expect(toPresenceUser({ color: "#2563eb", name: "Ada" })).toStrictEqual({
      color: "#2563eb",
      name: "Ada",
    });
  });
});

describe("CollaboratorAvatars", () => {
  afterEach(() => {
    cleanup();
  });

  it("lists you first, then others, and collapses the rest", () => {
    const { room } = createRoom(
      person("Ada Lovelace"),
      ["Grace Hopper", "Alan Turing", "Linus", "Margaret"].map(
        (name, connectionId) => ({ connectionId, presence: person(name) })
      )
    );
    const { container } = render(Harness, { max: 3, room });
    expect(labels(container)).toStrictEqual([
      "Ada Lovelace (you)",
      "Grace Hopper",
      "Alan Turing",
      "2 more: Linus, Margaret",
    ]);
  });

  it("renders nothing when empty and follows people joining and leaving", async () => {
    const { room, setOthers } = createRoom({}, [
      { connectionId: 1, presence: {} },
    ]);
    const { container } = render(Harness, { room });
    expect(container.querySelector("ul")).toBeNull();
    await act(() =>
      setOthers([{ connectionId: 2, presence: person("Grace Hopper") }])
    );
    expect(labels(container)).toStrictEqual(["Grace Hopper"]);
    await act(() => setOthers([]));
    expect(container.querySelector("ul")).toBeNull();
  });

  it("skips presence with fields of the wrong type", () => {
    const { room } = createRoom({}, [
      { connectionId: 1, presence: { user: { color: "#16a34a", name: 42 } } },
      { connectionId: 2, presence: { user: { color: "", name: "Ada" } } },
      {
        connectionId: 3,
        presence: { user: { avatar: 7, color: "#16a34a", name: "Ada" } },
      },
      { connectionId: 4, presence: person("Grace Hopper") },
    ]);
    const { container } = render(Harness, { room });
    expect(labels(container)).toStrictEqual(["Grace Hopper"]);
  });

  it("tries a new avatar after an earlier one failed", async () => {
    const { room, setSelf } = createRoom(withAvatar("/broken.png"));
    const { container } = render(Harness, { room });
    await act(() => {
      container.querySelector("img")?.dispatchEvent(new Event("error"));
    });
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent?.trim()).toBe("AL");
    await act(() => setSelf(withAvatar("/ada.png")));
    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "/ada.png"
    );
  });
});
