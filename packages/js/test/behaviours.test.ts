import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initAll, toast } from "../src/index.ts";

// 001 T094 — the @newbrush/js behaviours (T075), written before them: ARIA tabs, dialog focus return, the toast queue,
// roving tabindex (menus and toolbars), dismissables, the command palette, and initAll() being safe to call again.

const key = (el: Element, k: string, init: KeyboardEventInit = {}) =>
  el.dispatchEvent(
    new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }),
  );
const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector(sel) as T;
const $$ = <T extends Element = HTMLElement>(sel: string) =>
  [...document.querySelectorAll(sel)] as T[];

beforeEach(() => {
  document.body.innerHTML = "";
  document.documentElement.dir = "ltr";
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const TABS = `<div class="nb-tabs">
  <fieldset class="nb-tabs__list"><legend hidden>Sections</legend>
    <label class="nb-tabs__tab"><input type="radio" name="t" checked> One</label>
    <label class="nb-tabs__tab"><input type="radio" name="t"> Two</label>
    <label class="nb-tabs__tab"><input type="radio" name="t"> Three</label>
  </fieldset>
  <div class="nb-tabs__panel">1</div><div class="nb-tabs__panel">2</div><div class="nb-tabs__panel">3</div>
</div>`;

describe("tabs: the radio group becomes ARIA tabs", () => {
  it("adds tablist, tab and tabpanel roles wired together", () => {
    document.body.innerHTML = TABS;
    initAll();
    const list = $(".nb-tabs__list");
    expect(list.getAttribute("role")).toBe("tablist");
    expect(list.getAttribute("aria-label")).toBe("Sections");
    const tabs = $$(".nb-tabs__tab");
    const panels = $$(".nb-tabs__panel");
    tabs.forEach((tab, i) => {
      expect(tab.getAttribute("role")).toBe("tab");
      expect(tab.getAttribute("aria-selected")).toBe(String(i === 0));
      expect(tab.tabIndex).toBe(i === 0 ? 0 : -1);
      expect(tab.getAttribute("aria-controls")).toBe(panels[i]?.id);
      expect(panels[i]?.getAttribute("role")).toBe("tabpanel");
      expect(panels[i]?.getAttribute("aria-labelledby")).toBe(tab.id);
      // The radio stays as the state the CSS reads, but leaves the tab order and the accessibility tree.
      const radio = tab.querySelector("input") as HTMLInputElement;
      expect(radio.tabIndex).toBe(-1);
      expect(radio.hidden).toBe(true);
    });
  });

  it("arrow keys, Home and End move focus and select (wrapping); RTL flips the arrows", () => {
    document.body.innerHTML = TABS;
    initAll();
    const tabs = $$(".nb-tabs__tab");
    const radios = $$<HTMLInputElement>(".nb-tabs__tab input");
    tabs[0]?.focus();
    key(tabs[0] as Element, "ArrowRight");
    expect(document.activeElement).toBe(tabs[1]);
    expect(radios[1]?.checked).toBe(true);
    expect(tabs[1]?.getAttribute("aria-selected")).toBe("true");
    expect(tabs[0]?.getAttribute("aria-selected")).toBe("false");
    expect(tabs[1]?.tabIndex).toBe(0);
    key(tabs[1] as Element, "End");
    expect(radios[2]?.checked).toBe(true);
    key(tabs[2] as Element, "ArrowRight");
    expect(radios[0]?.checked).toBe(true);
    key(tabs[0] as Element, "Home");
    expect(document.activeElement).toBe(tabs[0]);

    document.documentElement.dir = "rtl";
    key(tabs[0] as Element, "ArrowLeft");
    expect(radios[1]?.checked).toBe(true);
  });

  it("a click (radio change) keeps aria-selected in sync", () => {
    document.body.innerHTML = TABS;
    initAll();
    const radio = $$<HTMLInputElement>(".nb-tabs__tab input")[2] as HTMLInputElement;
    radio.checked = true;
    radio.dispatchEvent(new Event("change", { bubbles: true }));
    expect($$(".nb-tabs__tab").map((t) => t.getAttribute("aria-selected"))).toEqual([
      "false",
      "false",
      "true",
    ]);
  });
});

describe("dialogs: focus returns to the opener", () => {
  it("data-nb-open opens the dialog; closing returns focus to the button", () => {
    document.body.innerHTML = `<button id="open" data-nb-open="dlg">Open</button>
<dialog id="dlg" class="nb-modal"><button id="inside" data-nb-close>Close</button></dialog>`;
    initAll();
    const opener = $("#open");
    const dialog = $<HTMLDialogElement>("#dlg");
    opener.focus();
    opener.click();
    expect(dialog.open).toBe(true);
    $("#inside").focus();
    $("#inside").click();
    expect(dialog.open).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  it("also remembers commandfor and popovertarget openers", () => {
    document.body.innerHTML = `<button id="open" commandfor="dlg" command="show-modal">Open</button>
<dialog id="dlg"><p>x</p></dialog>`;
    initAll();
    const opener = $("#open");
    const dialog = $<HTMLDialogElement>("#dlg");
    opener.focus();
    opener.click();
    if (!dialog.open) dialog.showModal(); // browsers without command support: the page opens it itself
    (document.activeElement as HTMLElement | null)?.blur();
    dialog.close();
    dialog.dispatchEvent(new Event("close"));
    expect(document.activeElement).toBe(opener);
  });
});

describe("toast queue", () => {
  it("creates one labelled region and announces toasts (alert for danger)", () => {
    const a = toast({ title: "Saved" });
    const b = toast({ title: "Failed", variant: "danger" });
    const regions = $$(".nb-toast-region");
    expect(regions).toHaveLength(1);
    expect(regions[0]?.getAttribute("aria-label")).toBe("Notifications");
    expect(a.element.getAttribute("role")).toBe("status");
    expect(b.element.getAttribute("role")).toBe("alert");
    expect(b.element.classList.contains("nb-toast--danger")).toBe(true);
    expect(a.element.querySelector(".nb-toast__title")?.textContent).toBe("Saved");
  });

  it("shows at most `max` at once and releases the queue in order", () => {
    const handles = ["1", "2", "3", "4", "5"].map((title) => toast({ title, duration: 0, max: 3 }));
    const shown = () =>
      $$(".nb-toast-region .nb-toast").map((t) => t.textContent?.trim().charAt(0));
    expect(shown()).toEqual(["1", "2", "3"]);
    handles[1]?.dismiss();
    expect(shown()).toEqual(["1", "3", "4"]);
    handles[0]?.dismiss();
    expect(shown()).toEqual(["3", "4", "5"]);
  });

  it("dismisses itself after `duration`, pauses while hovered, and has a close button", () => {
    vi.useFakeTimers();
    const t = toast({ title: "Later", duration: 1000 });
    t.element.dispatchEvent(new Event("pointerenter"));
    vi.advanceTimersByTime(5000);
    expect(t.element.isConnected).toBe(true);
    t.element.dispatchEvent(new Event("pointerleave"));
    vi.advanceTimersByTime(1000);
    expect(t.element.isConnected).toBe(false);

    const u = toast({ title: "Close me", duration: 0 });
    (u.element.querySelector(".nb-toast__close") as HTMLElement).click();
    expect(u.element.isConnected).toBe(false);
  });
});

describe("roving tabindex", () => {
  it("upgrades a popover menu to role=menu and moves focus with the arrows", () => {
    document.body.innerHTML = `<div class="nb-menu" id="m" popover>
  <button class="nb-menu__item">A</button><button class="nb-menu__item">B</button>
  <hr class="nb-menu__separator"><button class="nb-menu__item">C</button>
</div>`;
    initAll();
    const menu = $("#m");
    const items = $$(".nb-menu__item");
    expect(menu.getAttribute("role")).toBe("menu");
    expect(items.every((i) => i.getAttribute("role") === "menuitem")).toBe(true);
    expect($(".nb-menu__separator").getAttribute("role")).toBe("separator");
    expect(items.map((i) => i.tabIndex)).toEqual([0, -1, -1]);
    items[0]?.focus();
    key(items[0] as Element, "ArrowDown");
    expect(document.activeElement).toBe(items[1]);
    key(items[1] as Element, "ArrowDown");
    expect(document.activeElement).toBe(items[2]);
    key(items[2] as Element, "ArrowDown");
    expect(document.activeElement).toBe(items[0]);
    key(items[0] as Element, "End");
    expect(document.activeElement).toBe(items[2]);
    expect(items.map((i) => i.tabIndex)).toEqual([-1, -1, 0]);
  });

  it("leaves an inline navigation menu as links", () => {
    document.body.innerHTML = `<nav class="nb-menu nb-menu--inline"><a class="nb-menu__item" href="#a">A</a></nav>`;
    initAll();
    expect($(".nb-menu").hasAttribute("role")).toBe(false);
    expect($(".nb-menu__item").hasAttribute("role")).toBe(false);
  });

  it("[data-nb-roving] toolbars move with the arrows of their orientation", () => {
    document.body.innerHTML = `<div role="toolbar" data-nb-roving="horizontal"><button>B</button><button>I</button><button>U</button></div>`;
    initAll();
    const buttons = $$("button");
    expect(buttons.map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    buttons[0]?.focus();
    key(buttons[0] as Element, "ArrowDown"); // wrong axis: ignored
    expect(document.activeElement).toBe(buttons[0]);
    key(buttons[0] as Element, "ArrowRight");
    expect(document.activeElement).toBe(buttons[1]);
  });
});

describe("dismissables", () => {
  it("[data-nb-dismiss] removes its component, after a cancellable nb-dismiss event", () => {
    document.body.innerHTML = `<div class="nb-alert" id="a1"><button data-nb-dismiss>×</button></div>
<div class="nb-alert" id="a2"><button data-nb-dismiss>×</button></div>`;
    initAll();
    $("#a2").addEventListener("nb-dismiss", (e) => e.preventDefault());
    $("#a1 button").click();
    $("#a2 button").click();
    expect($("#a1")).toBeNull();
    expect($("#a2")).not.toBeNull();
  });

  it("Esc hides a tooltip until focus or the pointer leaves (WCAG 1.4.13)", () => {
    document.body.innerHTML = `<span class="nb-tooltip-wrap"><button id="b" aria-describedby="t">i</button><span class="nb-tooltip" role="tooltip" id="t">Tip</span></span>`;
    initAll();
    const wrap = $(".nb-tooltip-wrap");
    $("#b").focus();
    key($("#b"), "Escape");
    expect(wrap.hasAttribute("data-dismissed")).toBe(true);
    wrap.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    expect(wrap.hasAttribute("data-dismissed")).toBe(false);
  });
});

describe("command palette", () => {
  const COMMAND = `<div class="nb-command nb-command--inline">
  <div class="nb-command__search"><input type="search" aria-label="Search"></div>
  <div class="nb-command__list">
    <div class="nb-command__group" role="group"><p class="nb-command__heading">Pages</p>
      <a class="nb-command__item" href="#dash">Dashboard</a><a class="nb-command__item" href="#set">Settings</a></div>
    <div class="nb-command__group" role="group"><p class="nb-command__heading">Actions</p>
      <button class="nb-command__item" id="np">New project</button></div>
  </div>
  <p class="nb-command__empty">No results</p>
</div>`;

  it("wires the combobox pattern, filters items and groups, and shows the empty state", () => {
    document.body.innerHTML = COMMAND;
    initAll();
    const input = $<HTMLInputElement>(".nb-command__search input");
    expect(input.getAttribute("role")).toBe("combobox");
    expect($(".nb-command__list").getAttribute("role")).toBe("listbox");
    expect(input.getAttribute("aria-controls")).toBe($(".nb-command__list").id);
    expect($$(".nb-command__item").every((i) => i.getAttribute("role") === "option")).toBe(true);
    expect($(".nb-command__empty").hidden).toBe(true);

    input.value = "set";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect($$(".nb-command__item").map((i) => i.hidden)).toEqual([true, false, true]);
    expect($$(".nb-command__group").map((g) => g.hidden)).toEqual([false, true]);

    input.value = "zzz";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect($(".nb-command__empty").hidden).toBe(false);
  });

  it("arrow keys move the active option; Enter activates it", () => {
    document.body.innerHTML = COMMAND;
    initAll();
    const input = $<HTMLInputElement>(".nb-command__search input");
    const clicked = vi.fn();
    $("#np").addEventListener("click", clicked);
    key(input, "ArrowDown");
    const items = $$(".nb-command__item");
    expect(items[0]?.getAttribute("aria-selected")).toBe("true");
    expect(input.getAttribute("aria-activedescendant")).toBe(items[0]?.id);
    key(input, "ArrowUp"); // wraps to the last
    expect(input.getAttribute("aria-activedescendant")).toBe("np");
    key(input, "Enter");
    expect(clicked).toHaveBeenCalledOnce();
  });
});

describe("initAll()", () => {
  it("is idempotent: a second call adds no second set of handlers or regions", () => {
    document.body.innerHTML = TABS;
    initAll();
    initAll();
    initAll(document);
    const tabs = $$(".nb-tabs__tab");
    tabs[0]?.focus();
    key(tabs[0] as Element, "ArrowRight");
    expect(document.activeElement).toBe(tabs[1]); // one step, not three
    toast({ title: "x" });
    initAll();
    expect($$(".nb-toast-region")).toHaveLength(1);
  });

  it("enhances content added later when called on that subtree", () => {
    initAll();
    const host = document.createElement("div");
    host.innerHTML = TABS;
    document.body.append(host);
    initAll(host);
    expect(host.querySelector(".nb-tabs__list")?.getAttribute("role")).toBe("tablist");
  });
});
