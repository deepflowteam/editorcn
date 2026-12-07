import { describe, expect, it, vi } from "vitest";

import { mergeProps } from "./merge-props";

const noop = () => {
  // A stand-in attachment.
};

describe(mergeProps, () => {
  it("chains on* handlers present on both sides, left to right", () => {
    const calls: string[] = [];
    const first = vi.fn<(event: Event) => number>(() => calls.push("first"));
    const second = vi.fn<(event: Event) => number>(() => calls.push("second"));
    const third = vi.fn<(event: Event) => number>(() => calls.push("third"));
    const merged = mergeProps(
      { onclick: first },
      { onclick: second },
      { onclick: third }
    );

    const event = new MouseEvent("click");
    (merged.onclick as (event: Event) => void)(event);

    expect(calls).toStrictEqual(["first", "second", "third"]);
    expect(first).toHaveBeenCalledWith(event);
    expect(second).toHaveBeenCalledWith(event);
    expect(third).toHaveBeenCalledWith(event);
  });

  it("keeps a handler that only one side defines as is", () => {
    const onclick = vi.fn<() => void>();
    const onkeydown = vi.fn<() => void>();
    const merged = mergeProps({ onclick }, { onkeydown });
    expect(merged.onclick).toBe(onclick);
    expect(merged.onkeydown).toBe(onkeydown);
  });

  it("lets later non-handler values win", () => {
    const merged = mergeProps(
      { "aria-label": "Old", class: "a", id: "first", tabindex: 0 },
      { "aria-label": "New", class: "b", tabindex: -1 }
    );
    expect(merged).toStrictEqual({
      "aria-label": "New",
      class: "b",
      id: "first",
      tabindex: -1,
    });
  });

  it("ignores undefined values instead of clearing earlier ones", () => {
    const onclick = vi.fn<() => void>();
    const merged = mergeProps(
      { "aria-expanded": "true", id: "trigger", onclick },
      { "aria-expanded": undefined, id: undefined, onclick: undefined }
    );
    expect(merged.id).toBe("trigger");
    expect(merged["aria-expanded"]).toBe("true");
    expect(merged.onclick).toBe(onclick);
  });

  it("replaces a handler with a non-function value and vice versa", () => {
    const onclick = vi.fn<() => void>();
    expect(mergeProps({ onclick }, { onclick: null }).onclick).toBeNull();
    expect(mergeProps({ onclick: null }, { onclick }).onclick).toBe(onclick);
  });

  it("does not chain functions under keys that are not handlers", () => {
    const first = vi.fn<() => void>();
    const second = vi.fn<() => void>();
    const merged = mergeProps({ format: first }, { format: second });
    expect(merged.format).toBe(second);
  });

  it("preserves symbol keys", () => {
    const attachment = Symbol("attachment");
    const other = Symbol("other");
    const merged = mergeProps(
      { [attachment]: noop, id: "a" },
      { [other]: "value" }
    );
    expect(merged[attachment]).toBe(noop);
    expect(merged[other]).toBe("value");
    expect(Reflect.ownKeys(merged)).toStrictEqual(
      expect.arrayContaining([attachment, other, "id"])
    );
  });

  it("does not mutate its sources", () => {
    const onclick = vi.fn<() => void>();
    const left = { id: "a", onclick };
    const right = { id: "b", onclick: vi.fn<() => void>() };
    mergeProps(left, right);
    expect(left).toStrictEqual({ id: "a", onclick });
    expect(right.id).toBe("b");
  });
});
