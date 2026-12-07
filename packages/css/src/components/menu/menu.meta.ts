import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "menu",
  title: "Menu",
  description:
    "A dropdown list of actions or links in a native popover, placed under its trigger with CSS anchor positioning. Works without JavaScript; @newbrush/js adds arrow-key navigation.",
  className: "nb-menu",
  category: "navigation",
  anatomy: [
    { part: "root", className: "nb-menu", element: "div", required: true },
    {
      part: "item",
      className: "nb-menu__item",
      element: "button",
      required: true,
      requiredParent: "nb-menu",
    },
    { part: "label", className: "nb-menu__label", element: "p", required: false },
    { part: "separator", className: "nb-menu__separator", element: "hr", required: false },
    { part: "shortcut", className: "nb-menu__shortcut", element: "kbd", required: false },
  ],
  modifiers: [
    {
      name: "inline",
      className: "nb-menu--inline",
      description: "Shown in the page flow, not as a popover",
    },
    { name: "danger", className: "nb-menu__item--danger", description: "Destructive item" },
  ],
  sizes: [],
  states: ["popover-open", "hover", "focus-visible", "checked", "current", "disabled"],
  html: { element: "div", attributes: { popover: "" } },
  a11y: {
    requirements: [
      'Open it with a <button popovertarget="id"> that has a visible label or aria-label',
      'Items are <button> or <a href> elements; without JavaScript this is a list of buttons, not role="menu"',
      '@newbrush/js upgrades it to the ARIA menu pattern (role="menu", arrow keys)',
    ],
    keyboard: [
      "Enter or Space on the trigger opens the menu; Esc closes it and returns focus",
      "Tab moves between items",
    ],
  },
  tokens: ["--nb-color-surface-overlay", "--nb-elevation-3", "--nb-z-dropdown"],
  examples: [
    {
      title: "Dropdown",
      html: `<button type="button" class="nb-btn" popovertarget="menu-actions">Actions</button>
<div class="nb-menu" id="menu-actions" popover>
  <button type="button" class="nb-menu__item">Rename <kbd class="nb-menu__shortcut">F2</kbd></button>
  <button type="button" class="nb-menu__item">Duplicate</button>
  <hr class="nb-menu__separator">
  <button type="button" class="nb-menu__item nb-menu__item--danger">Delete</button>
</div>`,
    },
    {
      title: "Inline",
      html: `<nav class="nb-menu nb-menu--inline" aria-label="Account">
  <p class="nb-menu__label">Account</p>
  <a class="nb-menu__item" href="#profile" aria-current="page">Profile</a>
  <a class="nb-menu__item" href="#security">Security</a>
  <hr class="nb-menu__separator">
  <button type="button" class="nb-menu__item">Sign out</button>
</nav>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
