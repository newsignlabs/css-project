/**
 * Behaviours (001 T075). Every component works without them (constitution §III); these add the keyboard models and
 * ARIA that CSS cannot: tabs, dialog focus return, a toast queue, roving tabindex in menus and toolbars, dismissable
 * components and the command palette. `initAll()` is safe to call again (only new elements are enhanced) and does
 * nothing on a server.
 */

type Orientation = "horizontal" | "vertical" | "both";

const doc = (): Document | null => (typeof document === "undefined" ? null : document);

const enhanced = new WeakMap<object, Set<string>>();
/** True the first time `name` runs on `target`, false after: keeps initAll() idempotent. */
function once(target: object, name: string): boolean {
  let done = enhanced.get(target);
  if (!done) {
    done = new Set();
    enhanced.set(target, done);
  }
  if (done.has(name)) return false;
  done.add(name);
  return true;
}

let uid = 0;
const ensureId = (el: Element, prefix: string) => {
  if (!el.id) el.id = `nb-${prefix}-${++uid}`;
  return el.id;
};
const children = (el: Element, cls: string) =>
  [...el.children].filter((c): c is HTMLElement => c.classList.contains(cls));
const isRtl = (el: Element) => el.closest("[dir]")?.getAttribute("dir") === "rtl";
const all = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => [
  ...(root instanceof Element && root.matches(sel) ? [root as unknown as T] : []),
  ...root.querySelectorAll<T & Element>(sel),
];

/** The index an arrow, Home or End key moves to (wrapping), or null when the key does not move. */
function step(count: number, from: number, key: string, orientation: Orientation, rtl: boolean) {
  if (!count) return null;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const inline = orientation !== "vertical";
  const block = orientation !== "horizontal";
  const forward =
    (inline && key === (rtl ? "ArrowLeft" : "ArrowRight")) || (block && key === "ArrowDown");
  const back =
    (inline && key === (rtl ? "ArrowRight" : "ArrowLeft")) || (block && key === "ArrowUp");
  if (forward) return from < 0 ? 0 : (from + 1) % count;
  if (back) return from < 0 ? count - 1 : (from - 1 + count) % count;
  return null;
}

// ── Roving tabindex ─────────────────────────────────────────────────────────────────────────────────────────────

/** One tab stop for a group of controls; arrows (of `orientation`), Home and End move between them. */
function roving(container: HTMLElement, items: () => HTMLElement[], orientation: Orientation) {
  const focusable = () => items().filter((i) => !i.hidden && !i.hasAttribute("disabled"));
  const activate = (active: HTMLElement | undefined) => {
    for (const item of items()) item.tabIndex = item === active ? 0 : -1;
  };
  const list = focusable();
  activate(list.find((i) => i.tabIndex === 0 && i.hasAttribute("tabindex")) ?? list[0]);
  container.addEventListener("focusin", (e) => {
    if (focusable().includes(e.target as HTMLElement)) activate(e.target as HTMLElement);
  });
  container.addEventListener("keydown", (e) => {
    const list = focusable();
    const to = step(
      list.length,
      list.indexOf(e.target as HTMLElement),
      e.key,
      orientation,
      isRtl(container),
    );
    if (to === null || !list.includes(e.target as HTMLElement)) return;
    e.preventDefault();
    activate(list[to]);
    list[to]?.focus();
  });
}

const ROVING_ITEMS = ":is(button, a[href], input, select, textarea, [tabindex])";

function initRoving(root: ParentNode) {
  for (const el of all(root, "[data-nb-roving]")) {
    if (!once(el, "roving")) continue;
    const value = el.getAttribute("data-nb-roving");
    const orientation: Orientation =
      value === "horizontal" || value === "vertical" ? value : "both";
    roving(
      el,
      () =>
        [...el.querySelectorAll<HTMLElement>("[data-nb-roving-item]")].length
          ? [...el.querySelectorAll<HTMLElement>("[data-nb-roving-item]")]
          : [...el.children].filter((c): c is HTMLElement => c.matches(ROVING_ITEMS)),
      orientation,
    );
  }
}

/** Popover menus become ARIA menus (inline navigation menus stay links). */
function initMenus(root: ParentNode) {
  for (const menu of all(root, ".nb-menu[popover]")) {
    if (!once(menu, "menu")) continue;
    const items = () => [...menu.querySelectorAll<HTMLElement>(".nb-menu__item")];
    menu.setAttribute("role", "menu");
    for (const item of items()) item.setAttribute("role", "menuitem");
    for (const sep of menu.querySelectorAll(".nb-menu__separator"))
      sep.setAttribute("role", "separator");
    roving(menu, items, "vertical");
    menu.addEventListener("toggle", (e) => {
      if ((e as Event & { newState?: string }).newState === "open") items()[0]?.focus();
    });
  }
}

// ── Tabs ────────────────────────────────────────────────────────────────────────────────────────────────────────

/** The CSS radio-group tabs become the ARIA tabs pattern; the radios stay as the state the CSS reads. */
function initTabs(root: ParentNode) {
  for (const host of all(root, ".nb-tabs")) {
    if (!once(host, "tabs")) continue;
    const list = children(host, "nb-tabs__list")[0];
    if (!list) continue;
    const tabs = children(list, "nb-tabs__tab");
    const panels = children(host, "nb-tabs__panel");
    const radio = (tab: HTMLElement | undefined) => tab?.querySelector<HTMLInputElement>("input");
    list.setAttribute("role", "tablist");
    const legend = list.querySelector("legend")?.textContent?.trim();
    if (legend && !list.hasAttribute("aria-label")) list.setAttribute("aria-label", legend);
    tabs.forEach((tab, i) => {
      tab.setAttribute("role", "tab");
      ensureId(tab, "tab");
      const panel = panels[i];
      if (panel) {
        panel.setAttribute("role", "tabpanel");
        tab.setAttribute("aria-controls", ensureId(panel, "panel"));
        panel.setAttribute("aria-labelledby", tab.id);
        if (!panel.hasAttribute("tabindex")) panel.tabIndex = 0;
      }
      const input = radio(tab);
      // The radio stays as the :checked state the CSS reads, but leaves the tab order and the accessibility tree
      // (a focusable control inside a tab is nested-interactive). Clicking the label still checks it.
      if (input) {
        input.tabIndex = -1;
        input.hidden = true;
      }
    });
    const sync = () => {
      const selected = tabs.find((t) => radio(t)?.checked) ?? tabs[0];
      for (const tab of tabs) {
        tab.setAttribute("aria-selected", String(tab === selected && !!radio(tab)?.checked));
        tab.tabIndex = tab === selected ? 0 : -1;
      }
    };
    const select = (tab: HTMLElement | undefined) => {
      const input = radio(tab);
      if (input && !input.checked) {
        input.checked = true;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
      tab?.focus();
    };
    sync();
    list.addEventListener("change", sync);
    list.addEventListener("keydown", (e) => {
      const from = tabs.indexOf(e.target as HTMLElement);
      if (from < 0) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select(tabs[from]);
        return;
      }
      const to = step(tabs.length, from, e.key, "horizontal", isRtl(list));
      if (to === null) return;
      e.preventDefault();
      select(tabs[to]);
    });
  }
}

// ── Command palette ─────────────────────────────────────────────────────────────────────────────────────────────

/** The combobox pattern: typing filters the options and their groups, arrows move the active option, Enter runs it. */
function initCommand(root: ParentNode) {
  for (const palette of all(root, ".nb-command")) {
    if (!once(palette, "command")) continue;
    const input = palette.querySelector<HTMLInputElement>(".nb-command__search input");
    const list = palette.querySelector<HTMLElement>(".nb-command__list");
    if (!input || !list) continue;
    const items = [...list.querySelectorAll<HTMLElement>(".nb-command__item")];
    const groups = [...list.querySelectorAll<HTMLElement>(".nb-command__group")];
    const empty = palette.querySelector<HTMLElement>(".nb-command__empty");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "true");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", ensureId(list, "command-list"));
    list.setAttribute("role", "listbox");
    for (const item of items) {
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", "false");
      item.tabIndex = -1;
      ensureId(item, "command-item");
    }
    const label = (item: HTMLElement) => {
      const copy = item.cloneNode(true) as HTMLElement;
      for (const kbd of copy.querySelectorAll(".nb-command__shortcut")) kbd.remove();
      return (copy.textContent ?? "").trim().toLowerCase();
    };
    const visible = () => items.filter((i) => !i.hidden);
    let active: HTMLElement | undefined;
    const setActive = (item: HTMLElement | undefined) => {
      active = item;
      for (const i of items) i.setAttribute("aria-selected", String(i === item));
      if (item) {
        input.setAttribute("aria-activedescendant", item.id);
        item.scrollIntoView?.({ block: "nearest" });
      } else input.removeAttribute("aria-activedescendant");
    };
    const filter = () => {
      const query = input.value.trim().toLowerCase();
      for (const item of items) item.hidden = !!query && !label(item).includes(query);
      for (const group of groups)
        group.hidden = ![...group.querySelectorAll<HTMLElement>(".nb-command__item")].some(
          (i) => !i.hidden,
        );
      if (empty) empty.hidden = visible().length > 0;
      setActive(query ? visible()[0] : undefined);
    };
    if (empty) empty.hidden = items.length > 0;
    input.addEventListener("input", filter);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        if (!active) return;
        e.preventDefault();
        active.click();
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const list = visible();
      const to = step(list.length, active ? list.indexOf(active) : -1, e.key, "vertical", false);
      if (to === null) return;
      e.preventDefault();
      setActive(list[to]);
    });
    list.addEventListener("pointermove", (e) => {
      const item = (e.target as Element).closest<HTMLElement>(".nb-command__item");
      if (item && item !== active) setActive(item);
    });
  }
}

// ── Document-wide: dialogs, dismissables, tooltips ──────────────────────────────────────────────────────────────

const openers = new WeakMap<Element, HTMLElement>();

/** Focus goes back to the control that opened a dialog or popover, unless the page has already moved it elsewhere. */
function returnFocus(target: EventTarget | null) {
  if (!(target instanceof Element)) return;
  const opener = openers.get(target);
  const active = target.ownerDocument.activeElement;
  if (
    opener?.isConnected &&
    (!active || active === target.ownerDocument.body || target.contains(active))
  )
    opener.focus();
}

const DISMISSABLE = ".nb-alert, .nb-toast, .nb-chip, [data-nb-dismissible]";

function initDocument(d: Document) {
  if (!once(d, "document")) return;

  d.addEventListener("click", (e) => {
    const el = e.target instanceof Element ? e.target : null;
    const trigger = el?.closest<HTMLElement>("[data-nb-open], [commandfor], [popovertarget]");
    const closer = el?.closest<HTMLElement>("[data-nb-close]");
    const dismisser = el?.closest<HTMLElement>("[data-nb-dismiss], .nb-toast__close");

    if (closer) {
      const dialog = closer.closest("dialog");
      if (dialog?.open) {
        dialog.close();
        returnFocus(dialog);
      } else (closer.closest("[popover]") as HTMLElement | null)?.hidePopover?.();
    } else if (trigger) {
      const id =
        trigger.getAttribute("data-nb-open") ??
        trigger.getAttribute("commandfor") ??
        trigger.getAttribute("popovertarget");
      const target = id ? d.getElementById(id) : null;
      if (target) {
        openers.set(target, trigger);
        if (trigger.hasAttribute("data-nb-open")) {
          if (target instanceof HTMLDialogElement) {
            if (!target.open) target.showModal();
          } else target.showPopover?.();
        }
      }
    }

    if (dismisser) {
      const host = dismisser.closest<HTMLElement>(
        dismisser.getAttribute("data-nb-dismiss") || DISMISSABLE,
      );
      if (
        host?.isConnected &&
        host.dispatchEvent(new CustomEvent("nb-dismiss", { bubbles: true, cancelable: true }))
      )
        host.remove();
    }
  });

  d.addEventListener("close", (e) => returnFocus(e.target), true);
  d.addEventListener(
    "toggle",
    (e) => {
      if ((e as Event & { newState?: string }).newState === "closed") returnFocus(e.target);
    },
    true,
  );

  // Tooltips: Esc hides the one in use until focus or the pointer leaves it (WCAG 1.4.13 dismissable).
  d.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const wraps = new Set<Element>();
    const own = e.target instanceof Element ? e.target.closest(".nb-tooltip-wrap") : null;
    if (own) wraps.add(own);
    try {
      for (const w of d.querySelectorAll(".nb-tooltip-wrap:hover")) wraps.add(w);
    } catch {
      // :hover unsupported in this environment
    }
    for (const w of wraps) w.setAttribute("data-dismissed", "");
  });
  const reset = (e: Event) => {
    const wrap = e.target instanceof Element ? e.target.closest(".nb-tooltip-wrap") : null;
    if (wrap && e.target === wrap) wrap.removeAttribute("data-dismissed");
    else if (wrap && e.type === "focusout") wrap.removeAttribute("data-dismissed");
  };
  d.addEventListener("focusout", reset, true);
  d.addEventListener("pointerleave", reset, true);
}

// ── Toasts ──────────────────────────────────────────────────────────────────────────────────────────────────────

export interface ToastOptions {
  title: string;
  body?: string;
  variant?: "success" | "warning" | "danger" | "info";
  /** Milliseconds before it dismisses itself (paused while hovered or focused); 0 keeps it until dismissed. */
  duration?: number;
  /** Toasts visible at once; more wait in a queue (first in, first shown). */
  max?: number;
  /** Region to show it in; default the page's .nb-toast-region, created when missing. */
  region?: HTMLElement;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** One action button, e.g. Undo. */
  action?: { label: string; onClick: () => void };
}

export interface ToastHandle {
  /** The toast element (null on a server). */
  element: HTMLElement;
  dismiss(): void;
}

interface Pending {
  region: HTMLElement;
  max: number;
  show(): void;
}
const pending: Pending[] = [];

function pump(region: HTMLElement) {
  for (const entry of [...pending]) {
    if (entry.region !== region) continue;
    if (children(region, "nb-toast").length >= entry.max) break;
    pending.splice(pending.indexOf(entry), 1);
    entry.show();
  }
}

function toastRegion(d: Document, given?: HTMLElement): HTMLElement {
  if (given) return given;
  const found = d.querySelector<HTMLElement>(".nb-toast-region:not(.nb-toast-region--static)");
  if (found) return found;
  const region = d.createElement("section");
  region.className = "nb-toast-region";
  region.setAttribute("aria-label", "Notifications");
  d.body.append(region);
  return region;
}

/** Shows a toast in the page's toast region, queueing it when `max` are already showing. */
export function toast(options: ToastOptions): ToastHandle {
  const d = doc();
  if (!d) return { element: null as unknown as HTMLElement, dismiss() {} };
  const el = d.createElement("div");
  el.className = `nb-toast${options.variant ? ` nb-toast--${options.variant}` : ""}`;
  el.setAttribute("role", options.variant === "danger" ? "alert" : "status");
  const part = (tag: string, cls: string, text: string) => {
    const node = d.createElement(tag);
    node.className = cls;
    node.textContent = text;
    el.append(node);
    return node;
  };
  part("p", "nb-toast__title", options.title);
  if (options.body) part("p", "nb-toast__body", options.body);
  if (options.action) {
    const actions = d.createElement("div");
    actions.className = "nb-toast__actions";
    const button = d.createElement("button");
    button.type = "button";
    button.className = "nb-btn nb-btn--sm";
    button.textContent = options.action.label;
    button.addEventListener("click", () => {
      options.action?.onClick();
      dismiss();
    });
    actions.append(button);
    el.append(actions);
  }
  const close = part(
    "button",
    "nb-btn nb-btn--ghost nb-btn--sm nb-btn--icon nb-toast__close",
    "×",
  ) as HTMLButtonElement;
  close.type = "button";
  close.setAttribute("aria-label", options.closeLabel ?? "Dismiss");

  const region = toastRegion(d, options.region);
  const duration = options.duration ?? 5000;
  let remaining = duration;
  let started = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let gone = false;
  const start = () => {
    if (timer !== undefined || gone || duration <= 0 || !el.isConnected) return;
    started = Date.now();
    timer = setTimeout(dismiss, remaining);
  };
  const pause = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    remaining -= Date.now() - started;
  };
  el.addEventListener("pointerenter", pause);
  el.addEventListener("focusin", pause);
  el.addEventListener("pointerleave", start);
  el.addEventListener("focusout", start);
  close.addEventListener("click", () => dismiss());

  const entry: Pending = {
    region,
    max: options.max ?? 3,
    show() {
      region.append(el);
      start();
    },
  };
  function dismiss() {
    if (gone) return;
    gone = true;
    if (timer !== undefined) clearTimeout(timer);
    const queued = pending.indexOf(entry);
    if (queued >= 0) pending.splice(queued, 1);
    el.remove();
    pump(region);
  }
  pending.push(entry);
  pump(region);
  return { element: el, dismiss };
}

// ── Entry point ─────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Enhances every newBrush component under `root` (default the whole document) that needs JavaScript for its keyboard
 * model or ARIA. Safe to call again after adding content: elements already enhanced are skipped. No-op on a server.
 */
export function initAll(root?: ParentNode): void {
  const d = doc();
  if (!d) return;
  const scope = root ?? d;
  initDocument((scope as Node).ownerDocument ?? d);
  initTabs(scope);
  initMenus(scope);
  initRoving(scope);
  initCommand(scope);
}
