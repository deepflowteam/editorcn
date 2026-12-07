import { cleanup, fireEvent, render, waitFor } from "@testing-library/svelte";
import { flushSync } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";

import ButtonHarness from "./__tests__/button-harness.svelte";
import ControlledDropdownHarness from "./__tests__/controlled-dropdown-harness.svelte";
import DropdownHarness from "./__tests__/dropdown-harness.svelte";
import PopoverHarness from "./__tests__/popover-harness.svelte";
import TabsHarness from "./__tests__/tabs-harness.svelte";
import Button from "./button.svelte";

const floating = () =>
  document.body.querySelector<HTMLElement>("[data-ext-floating]:not([role])");

const tooltipElement = () =>
  document.querySelector<HTMLElement>("#ext-tooltip");

const byText = (root: ParentNode, selector: string, text: string) => {
  const element = [...root.querySelectorAll<HTMLElement>(selector)].find(
    (item) => item.textContent?.trim() === text
  );
  if (!element) {
    throw new Error(`${selector} "${text}" not found`);
  }
  return element;
};

const hover = async (element: HTMLElement) => {
  await fireEvent.pointerEnter(element, { pointerType: "mouse" });
};

// Preset slot tokens: the preprocessor must have replaced every one.
const slotToken = /(?<![\w-])ec-[a-z0-9]/;

const classTokens = () =>
  [...document.querySelectorAll<HTMLElement>("[class]")].flatMap((element) =>
    (element.getAttribute("class") ?? "").split(/\s+/)
  );

describe("extensions ui", () => {
  afterEach(async () => {
    cleanup();
    // Let the shared tooltip finish its exit and leave the body.
    await waitFor(() => {
      if (tooltipElement()) {
        throw new Error("the tooltip is still in the body");
      }
    });
  });

  describe("DropdownMenu", () => {
    it("opens and closes from the trigger", async () => {
      const onOpenChange = vi.fn<(open: boolean) => void>();
      const { container } = render(DropdownHarness, {
        props: { onOpenChange },
      });
      const trigger = byText(container, "button", "More");
      expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
      expect(trigger.getAttribute("aria-expanded")).toBe("false");
      expect(floating()).toBeNull();

      await fireEvent.click(trigger);
      expect(trigger.getAttribute("aria-expanded")).toBe("true");
      const menu = floating()?.querySelector('[role="menu"]');
      expect(menu?.getAttribute("aria-label")).toBe("Actions");
      expect(menu?.querySelectorAll("[data-dropdown-item]")).toHaveLength(2);
      expect(onOpenChange).toHaveBeenLastCalledWith(true);

      await fireEvent.click(trigger);
      expect(floating()).toBeNull();
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it("closes on Escape", async () => {
      const { container } = render(DropdownHarness);
      await fireEvent.click(byText(container, "button", "More"));
      expect(floating()).not.toBeNull();
      await fireEvent.keyDown(document.body, { key: "Escape" });
      expect(floating()).toBeNull();
    });

    it("closes on an outside pointerdown but not on one inside", async () => {
      const { container, component } = render(DropdownHarness);
      await fireEvent.click(byText(container, "button", "More"));
      const content = floating();
      if (!content) {
        throw new Error("menu not open");
      }
      await fireEvent.pointerDown(byText(content, "button", "Duplicate"));
      expect(floating()).not.toBeNull();
      await fireEvent.pointerDown(byText(container, "button", "Outside"));
      expect(floating()).toBeNull();
      expect(component.getOpen()).toBeFalsy();
    });

    it("renders open when `open` is passed and follows the parent", async () => {
      const { container, component } = render(ControlledDropdownHarness, {
        props: { initial: true },
      });
      const trigger = byText(container, "button", "Menu");
      expect(floating()).not.toBeNull();
      expect(trigger.getAttribute("aria-expanded")).toBe("true");

      await fireEvent.click(byText(container, "button", "External"));
      expect(floating()).toBeNull();
      await fireEvent.click(byText(container, "button", "External"));
      expect(floating()).not.toBeNull();

      await fireEvent.keyDown(document.body, { key: "Escape" });
      expect(floating()).toBeNull();
      expect(component.getChanges()).toStrictEqual([false]);

      await fireEvent.click(trigger);
      expect(floating()).not.toBeNull();
      expect(component.getChanges()).toStrictEqual([false, true]);
    });

    it("moves the hover pill to the hovered item", async () => {
      const { container } = render(DropdownHarness, { props: { open: true } });
      expect(container).toBeTruthy();
      const content = floating();
      if (!content) {
        throw new Error("menu not open");
      }
      const pill = content.querySelector<HTMLElement>(".ext-dropdown-pill");
      expect(
        pill?.classList.contains("ext-dropdown-pill--visible")
      ).toBeFalsy();
      await fireEvent.mouseOver(byText(content, "button", "Delete"));
      expect(
        pill?.classList.contains("ext-dropdown-pill--visible")
      ).toBeTruthy();
      await fireEvent.mouseLeave(
        content.querySelector('[role="menu"]') as Element
      );
      expect(
        pill?.classList.contains("ext-dropdown-pill--visible")
      ).toBeFalsy();
    });
  });

  describe("Popover", () => {
    it("portals the positioned content to the body", async () => {
      const { container } = render(PopoverHarness);
      const trigger = byText(container, "button", "Open popover");
      expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
      await fireEvent.click(trigger);

      const content = floating();
      expect(content?.parentElement).toBe(document.body);
      expect(container.contains(content)).toBeFalsy();
      expect(content?.style.position).toBe("fixed");
      expect(content?.style.zIndex).toBe("60");
      expect(content?.style.left).toMatch(/px$/);
      expect(content?.style.top).toMatch(/px$/);
      expect(["top", "bottom"]).toContain(content?.dataset.side);
      expect(content?.querySelector('[role="dialog"]')).not.toBeNull();

      cleanup();
      expect(floating()).toBeNull();
    });
  });

  describe("Tooltip", () => {
    it("appears on hover and hides after the pointer leaves", async () => {
      const { container } = render(Button, { props: { tooltip: "Bold" } });
      const button = container.querySelector("button") as HTMLButtonElement;
      expect(button.getAttribute("aria-label")).toBe("Bold");

      await hover(button);
      const tooltip = tooltipElement();
      expect(tooltip?.getAttribute("role")).toBe("tooltip");
      expect(tooltip?.textContent).toBe("Bold");
      expect(tooltip?.dataset.state).toBe("open");
      expect(button.getAttribute("aria-describedby")).toBe("ext-tooltip");

      await fireEvent.pointerLeave(button);
      await waitFor(() => {
        expect(tooltip?.dataset.state).toBe("closed");
      });
      expect(button.hasAttribute("aria-describedby")).toBeFalsy();
    });

    it("ignores touch pointers and hides on pointerdown", async () => {
      const { container } = render(Button, { props: { tooltip: "Bold" } });
      const button = container.querySelector("button") as HTMLButtonElement;
      await fireEvent.pointerEnter(button, { pointerType: "touch" });
      expect(tooltipElement()).toBeNull();
      await hover(button);
      expect(tooltipElement()?.dataset.state).toBe("open");
      await fireEvent.pointerDown(button);
      expect(tooltipElement()?.dataset.state).toBe("closed");
    });

    it("appears on keyboard focus and hides on blur", () => {
      const { container } = render(Button, { props: { tooltip: "Italic" } });
      const button = container.querySelector("button") as HTMLButtonElement;
      button.focus();
      expect(tooltipElement()?.textContent).toBe("Italic");
      expect(tooltipElement()?.dataset.state).toBe("open");
      button.blur();
      expect(tooltipElement()?.dataset.state).toBe("closed");
    });

    it("updates its text while shown and hides when it is cleared", async () => {
      const { container, rerender } = render(ButtonHarness);
      const button = byText(container, "button", "B");
      await hover(button);
      expect(tooltipElement()?.textContent).toBe("Bold");
      await rerender({ tooltip: "Strong" });
      expect(tooltipElement()?.textContent).toBe("Strong");
      expect(tooltipElement()?.dataset.state).toBe("open");
      await rerender({ tooltip: "" });
      expect(tooltipElement()?.dataset.state).toBe("closed");
    });

    it("hides when the trigger unmounts", async () => {
      const { container, unmount } = render(Button, {
        props: { tooltip: "Bold" },
      });
      await hover(container.querySelector("button") as HTMLButtonElement);
      expect(tooltipElement()?.dataset.state).toBe("open");
      unmount();
      expect(tooltipElement()?.dataset.state).toBe("closed");
    });
  });

  describe("Button and form controls", () => {
    it("renders its state, a tooltip trigger and passes attributes through", () => {
      const { container } = render(ButtonHarness);
      const button = byText(container, "button", "B");
      expect(button.getAttribute("type")).toBe("button");
      expect(button.dataset.state).toBe("on");
      expect(button.getAttribute("aria-pressed")).toBe("true");
      expect(button.classList.contains("ext-btn--active")).toBeTruthy();
      expect(
        container
          .querySelector(".ext-separator")
          ?.classList.contains("ext-separator--vertical")
      ).toBeTruthy();
    });

    it("binds the input value", async () => {
      const { container, component } = render(ButtonHarness);
      const input = container.querySelector("input") as HTMLInputElement;
      await fireEvent.input(input, { target: { value: "png" } });
      expect(component.getValue()).toBe("png");
    });
  });

  describe("Tabs", () => {
    it("switches the visible panel", async () => {
      const onclick = vi.fn<() => void>();
      const { container } = render(TabsHarness, { props: { onclick } });
      const upload = byText(container, '[role="tab"]', "Upload");
      const link = byText(container, '[role="tab"]', "Embed link");
      expect(upload.getAttribute("aria-selected")).toBe("true");
      expect(link.getAttribute("aria-selected")).toBe("false");
      expect(container.querySelector('[role="tabpanel"]')?.textContent).toBe(
        "Upload panel"
      );

      await fireEvent.click(link);
      expect(onclick).toHaveBeenCalledOnce();
      expect(link.getAttribute("aria-selected")).toBe("true");
      expect(link.classList.contains("ext-tabs-trigger--active")).toBeTruthy();
      expect(upload.getAttribute("aria-selected")).toBe("false");
      expect(container.querySelectorAll('[role="tabpanel"]')).toHaveLength(1);
      expect(container.querySelector('[role="tabpanel"]')?.textContent).toBe(
        "Link panel"
      );
    });
  });

  describe("preset slots", () => {
    it("leaves no slot token in rendered classes", async () => {
      render(DropdownHarness, { props: { open: true } });
      render(PopoverHarness, { props: { open: true } });
      render(TabsHarness);
      const { container } = render(ButtonHarness);
      await hover(byText(container, "button", "B"));
      flushSync();

      const tokens = classTokens();
      expect(tokens).toContain("ext-tooltip");
      expect(tokens).toContain("ext-dropdown-content");
      expect(tokens).toContain("ext-popover-content");
      expect(tokens).toContain("ext-tabs-list");
      // The preset classes were swapped in (e.g. the button's height).
      expect(tokens).toContain("h-8");
      expect(tokens.filter((token) => slotToken.test(token))).toStrictEqual([]);
    });
  });
});
