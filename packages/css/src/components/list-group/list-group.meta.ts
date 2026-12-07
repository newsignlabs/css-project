import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "list-group",
  title: "List group",
  description:
    "A bordered list of rows, either plain items or full-row links and buttons with a current state and a trailing slot.",
  className: "nb-list-group",
  category: "content",
  anatomy: [
    { part: "root", className: "nb-list-group", element: "ul", required: true },
    {
      part: "item",
      className: "nb-list-group__item",
      element: "li",
      required: true,
      requiredParent: "nb-list-group",
    },
    {
      part: "action",
      className: "nb-list-group__action",
      element: "a",
      required: false,
      requiredParent: "nb-list-group__item",
    },
    { part: "meta", className: "nb-list-group__meta", element: "span", required: false },
  ],
  modifiers: [
    { name: "flush", className: "nb-list-group--flush", description: "No outer border, for cards" },
  ],
  sizes: [],
  states: ["hover", "focus-visible", "current", "disabled"],
  html: { element: "ul" },
  a11y: {
    requirements: [
      'Mark the current link with aria-current="page" (or "true"), not only with a class',
      "Wrap navigation lists in <nav> with an aria-label",
    ],
    keyboard: ["Tab moves between actions"],
  },
  tokens: ["--nb-color-border", "--nb-color-accent-subtle", "--nb-control-height-lg"],
  examples: [
    {
      title: "Navigation list",
      html: `<nav aria-label="Settings">
  <ul class="nb-list-group">
    <li class="nb-list-group__item"><a class="nb-list-group__action" href="#profile" aria-current="page">Profile</a></li>
    <li class="nb-list-group__item"><a class="nb-list-group__action" href="#billing">Billing <span class="nb-list-group__meta">2 due</span></a></li>
    <li class="nb-list-group__item"><a class="nb-list-group__action" href="#team">Team</a></li>
  </ul>
</nav>`,
    },
    {
      title: "Plain items",
      html: `<ul class="nb-list-group">
  <li class="nb-list-group__item">Inbox <span class="nb-list-group__meta">12</span></li>
  <li class="nb-list-group__item">Drafts <span class="nb-list-group__meta">3</span></li>
  <li class="nb-list-group__item">Archive</li>
</ul>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
