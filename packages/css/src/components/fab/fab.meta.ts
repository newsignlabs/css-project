import { defineComponent, SINCE } from "../../meta.ts";

const plus = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

export default defineComponent({
  name: "fab",
  title: "Floating action button",
  description:
    "The page's main action as a round button fixed to the end corner of the viewport, icon-only or extended with a label.",
  className: "nb-fab",
  category: "actions",
  anatomy: [{ part: "root", className: "nb-fab", element: "button", required: true }],
  modifiers: [
    { name: "extended", className: "nb-fab--extended", description: "Icon and text label" },
    { name: "sm", className: "nb-fab--sm", description: "Smaller button" },
    { name: "start", className: "nb-fab--start", description: "Fixed to the start corner" },
    { name: "static", className: "nb-fab--static", description: "In the page flow, not fixed" },
  ],
  sizes: ["sm"],
  states: ["hover", "active", "focus-visible"],
  html: { element: "button", attributes: { type: "button" } },
  a11y: {
    requirements: [
      "An icon-only button needs an aria-label naming the action",
      "Use one per page, for its primary action, and keep it from covering content at the end of the page",
    ],
    keyboard: ["Reached with Tab in document order; place it where that order makes sense"],
  },
  tokens: ["--nb-color-accent", "--nb-color-on-accent", "--nb-elevation-3", "--nb-z-sticky"],
  examples: [
    {
      title: "Icon and extended",
      html: `<div style="display: flex; gap: 1rem; align-items: center">
  <button type="button" class="nb-fab nb-fab--static" aria-label="New message">${plus}</button>
  <button type="button" class="nb-fab nb-fab--static nb-fab--extended">${plus} New message</button>
  <button type="button" class="nb-fab nb-fab--static nb-fab--sm" aria-label="Add item">${plus}</button>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
