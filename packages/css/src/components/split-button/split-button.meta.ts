import { defineComponent, SINCE } from "../../meta.ts";

const chevron = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;

export default defineComponent({
  name: "split-button",
  title: "Split button",
  description:
    "A main action joined to a toggle that opens a menu of related actions, such as Save with Save as and Export.",
  className: "nb-split-btn",
  category: "actions",
  anatomy: [
    { part: "root", className: "nb-split-btn", element: "div", required: true },
    { part: "action", className: "nb-btn", element: "button", required: true },
    {
      part: "toggle",
      className: "nb-split-btn__toggle",
      element: "button",
      required: true,
      requiredParent: "nb-split-btn",
    },
    { part: "menu", className: "nb-menu", element: "div", required: true },
  ],
  modifiers: [],
  sizes: ["sm", "lg"],
  states: ["hover", "focus-visible", "disabled"],
  html: { element: "div" },
  a11y: {
    requirements: [
      'The toggle is a <button popovertarget> with an aria-label such as "More save options"',
      "Both halves use the same nb-btn variant and size",
    ],
    keyboard: ["Tab reaches the action, then the toggle; Enter on the toggle opens the menu"],
  },
  tokens: ["--nb-control-border-width"],
  examples: [
    {
      title: "Primary",
      html: `<div class="nb-split-btn">
  <button type="button" class="nb-btn nb-btn--primary">Save</button>
  <button type="button" class="nb-btn nb-btn--primary nb-split-btn__toggle" popovertarget="split-save" aria-label="More save options">${chevron}</button>
  <div class="nb-menu" id="split-save" popover>
    <button type="button" class="nb-menu__item">Save as…</button>
    <button type="button" class="nb-menu__item">Save a copy</button>
    <button type="button" class="nb-menu__item">Export</button>
  </div>
</div>`,
    },
    {
      title: "Default, small",
      html: `<div class="nb-split-btn">
  <button type="button" class="nb-btn nb-btn--sm">Merge</button>
  <button type="button" class="nb-btn nb-btn--sm nb-split-btn__toggle" popovertarget="split-merge" aria-label="More merge options">${chevron}</button>
  <div class="nb-menu" id="split-merge" popover>
    <button type="button" class="nb-menu__item">Squash and merge</button>
    <button type="button" class="nb-menu__item">Rebase and merge</button>
  </div>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
