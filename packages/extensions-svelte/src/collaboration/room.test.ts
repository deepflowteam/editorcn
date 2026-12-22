import { act, cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";

import Harness from "./__tests__/room-harness.svelte";

interface FakeRoom {
  connect: () => void;
  disconnect: () => void;
  initialPresence: unknown;
  leave: ReturnType<typeof vi.fn>;
}

const rooms = vi.hoisted(() => new Map<string, FakeRoom>());

vi.mock(import("@liveblocks/client"), () => ({
  createClient: (() => ({
    enterRoom: (id: string, options: { initialPresence: unknown }) => {
      const listeners = new Set<[string, () => void]>();
      let self: object | null = null;
      const emit = (event: string) => {
        for (const [name, listener] of listeners) {
          if (name === event) {
            listener();
          }
        }
      };
      const leave = vi.fn<() => void>();
      rooms.set(id, {
        // Like the real client: the status changes before `getSelf()` does.
        connect: () => {
          emit("status");
          self = {};
          emit("others");
        },
        disconnect: () => {
          self = null;
          emit("status");
          emit("others");
        },
        initialPresence: options.initialPresence,
        leave,
      });
      return {
        leave,
        room: {
          getSelf: () => self,
          id,
          subscribe: (event: string, listener: () => void) => {
            const entry: [string, () => void] = [event, listener];
            listeners.add(entry);
            return () => listeners.delete(entry);
          },
        },
      };
    },
  })) as never,
}));

const child = () => document.querySelector('[data-testid="child"]');
const fallback = () => document.querySelector('[aria-label="Connecting"]');

describe("CollaborationRoom", () => {
  afterEach(() => {
    cleanup();
    rooms.clear();
  });

  it("shows the fallback until connected, then keeps the children", async () => {
    render(Harness, { roomId: "a" });
    expect(fallback()).not.toBeNull();
    expect(child()).toBeNull();
    expect(rooms.get("a")?.initialPresence).toStrictEqual({
      user: { color: "#16a34a", name: "Ada" },
    });
    await act(() => rooms.get("a")?.connect());
    expect(fallback()).toBeNull();
    expect(child()?.textContent).toBe("a");
    await act(() => rooms.get("a")?.disconnect());
    expect(child()?.textContent).toBe("a");
  });

  it("leaves the old room when the id changes", async () => {
    const { rerender } = render(Harness, { roomId: "a" });
    await act(() => rooms.get("a")?.connect());
    await rerender({ roomId: "b" });
    expect(rooms.get("a")?.leave).toHaveBeenCalledOnce();
    expect(fallback()).not.toBeNull();
    await act(() => rooms.get("b")?.connect());
    expect(child()?.textContent).toBe("b");
  });

  it("leaves the room and removes the Liveblocks badge on unmount", () => {
    const badge = document.createElement("div");
    badge.id = "liveblocks-badge";
    document.body.append(badge);
    const { unmount } = render(Harness, { roomId: "a" });
    unmount();
    expect(rooms.get("a")?.leave).toHaveBeenCalledOnce();
    expect(document.querySelector("#liveblocks-badge")).toBeNull();
  });
});
