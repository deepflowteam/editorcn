import {
  act,
  cleanup,
  fireEvent,
  render,
  waitFor,
} from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";

import ControlRefHarness from "./__tests__/control-ref-harness.svelte";
import EmbedDialog from "./__tests__/embed-dialog-harness.svelte";
import Control from "./control.svelte";

const button = (container: HTMLElement) => {
  const element = container.querySelector("button");
  if (!element) {
    throw new Error("button not found");
  }
  return element;
};

describe("RichTextEditor.Control", () => {
  afterEach(() => {
    cleanup();
  });

  it("binds its ref to the button", () => {
    const { component, container } = render(ControlRefHarness);
    expect(component.getRef()).toBe(button(container));
  });

  it("passes the click event to onclick", async () => {
    const onclick = vi.fn<(event: MouseEvent) => void>();
    const { container } = render(Control, {
      props: { "aria-label": "Bold", onclick },
    });
    await fireEvent.click(button(container));
    expect(onclick).toHaveBeenCalledOnce();
    expect(onclick.mock.calls[0]?.[0].type).toBe("click");
  });

  it("prevents the default mousedown and still calls onmousedown", () => {
    const onmousedown = vi.fn<(event: MouseEvent) => void>();
    const { container } = render(Control, {
      props: { "aria-label": "Bold", onmousedown },
    });
    const event = new MouseEvent("mousedown", {
      bubbles: true,
      cancelable: true,
    });
    button(container).dispatchEvent(event);
    expect(event.defaultPrevented).toBeTruthy();
    expect(onmousedown).toHaveBeenCalledOnce();
    expect(onmousedown.mock.calls[0]?.[0]).toBe(event);
  });

  it("does not add trigger attributes outside a trigger", () => {
    const { container } = render(Control, { props: { "aria-label": "Bold" } });
    const element = button(container);
    expect(element.getAttribute("aria-label")).toBe("Bold");
    expect(element.hasAttribute("aria-expanded")).toBeFalsy();
    expect(element.hasAttribute("aria-haspopup")).toBeFalsy();
    expect(element.hasAttribute("aria-controls")).toBeFalsy();
  });

  it("passes through id and the trigger attributes it is given", () => {
    const { container } = render(Control, {
      props: {
        "aria-controls": "menu",
        "aria-expanded": "false",
        "aria-haspopup": "menu",
        "aria-label": "More",
        id: "more-control",
      },
    });
    const element = button(container);
    expect(element.id).toBe("more-control");
    expect(element.getAttribute("aria-controls")).toBe("menu");
    expect(element.getAttribute("aria-expanded")).toBe("false");
    expect(element.getAttribute("aria-haspopup")).toBe("menu");
  });

  it("reflects the active prop and stays controlled when clicked", async () => {
    const { container, rerender } = render(Control, {
      props: { active: true, "aria-label": "Bold" },
    });
    const element = button(container);
    expect(element.dataset.state).toBe("on");
    expect(element.getAttribute("aria-pressed")).toBe("true");

    await fireEvent.click(element);
    expect(element.dataset.state).toBe("on");

    await rerender({ active: false });
    expect(element.dataset.state).toBe("off");
    expect(element.getAttribute("aria-pressed")).toBe("false");

    await fireEvent.click(element);
    expect(element.dataset.state).toBe("off");
  });

  it("disables the button and ignores clicks when disabled", async () => {
    const onclick = vi.fn<() => void>();
    const { container } = render(Control, {
      props: { "aria-label": "Bold", disabled: true, onclick },
    });
    const element = button(container);
    expect(element.disabled).toBeTruthy();
    await fireEvent.click(element);
    expect(onclick).not.toHaveBeenCalled();
  });

  it("adds its class to the control classes", () => {
    const { container } = render(Control, {
      props: { "aria-label": "Bold", class: "my-control" },
    });
    const classes = button(container).classList;
    expect(classes.contains("rte-control-button")).toBeTruthy();
    expect(classes.contains("my-control")).toBeTruthy();
  });

  it("announces the dialog it opens inside the toolbar tooltip", async () => {
    const { container } = render(EmbedDialog, {
      props: { inToolbar: true, title: "Embed YouTube video" },
    });
    const element = container.querySelector<HTMLElement>(
      "button[aria-label=Embed]"
    );
    expect(element?.getAttribute("aria-haspopup")).toBe("dialog");
    await fireEvent.click(element as HTMLElement);
    expect(element?.getAttribute("aria-expanded")).toBe("true");
    expect(element?.getAttribute("aria-controls")).toBe(
      document.querySelector("[role=dialog]")?.id
    );
  });

  it("announces the dialog it opens", async () => {
    const { container } = render(EmbedDialog);
    const element = container.querySelector<HTMLElement>(
      "button[aria-label=Embed]"
    );
    expect(element?.getAttribute("aria-haspopup")).toBe("dialog");
    expect(element?.getAttribute("aria-expanded")).toBe("false");
    await fireEvent.click(element as HTMLElement);
    expect(element?.getAttribute("aria-expanded")).toBe("true");
    const content = document.querySelector("[role=dialog]");
    expect(element?.getAttribute("aria-controls")).toBe(content?.id);
  });

  it("gets focus back when the dialog closes", async () => {
    const { container } = render(EmbedDialog);
    const element = container.querySelector<HTMLElement>(
      "button[aria-label=Embed]"
    );
    element?.focus();
    await fireEvent.click(element as HTMLElement);
    expect(document.querySelector("[role=dialog]")).not.toBeNull();
    await act(() => {
      document.activeElement?.dispatchEvent(
        new KeyboardEvent("keydown", { bubbles: true, key: "Escape" })
      );
    });
    await waitFor(() => {
      expect(document.querySelector("[role=dialog]")).toBeNull();
    });
    expect(document.activeElement).toBe(element);
  });
});
