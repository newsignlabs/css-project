import { defineComponent, SINCE } from "../../meta.ts";

const info = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

export default defineComponent({
  name: "tooltip",
  title: "Tooltip",
  description:
    "A short description shown when its trigger is hovered or focused, above, below or beside it. CSS only; Esc to dismiss comes with @newbrush/js.",
  className: "nb-tooltip",
  category: "feedback",
  anatomy: [
    { part: "wrap", className: "nb-tooltip-wrap", element: "span", required: true },
    {
      part: "root",
      className: "nb-tooltip",
      element: "span",
      required: true,
      requiredParent: "nb-tooltip-wrap",
    },
  ],
  modifiers: [
    { name: "below", className: "nb-tooltip--below", description: "Below the trigger" },
    { name: "end", className: "nb-tooltip--end", description: "After the trigger (right in LTR)" },
    { name: "start", className: "nb-tooltip--start", description: "Before the trigger" },
  ],
  sizes: [],
  states: ["hover", "focus-within"],
  html: { element: "span", attributes: { role: "tooltip" } },
  a11y: {
    requirements: [
      'The tip has role="tooltip" and an id; the trigger points at it with aria-describedby',
      "The trigger must be focusable (a button or link) so keyboard users can open it",
      "Never put essential information or interactive content in a tooltip",
      "An icon-only trigger still needs its own aria-label: the tooltip describes, it does not name",
    ],
    keyboard: ["Focusing the trigger shows the tip; Esc hides it with @newbrush/js"],
  },
  tokens: ["--nb-color-surface-inverse", "--nb-color-text-inverse", "--nb-z-tooltip"],
  examples: [
    {
      title: "Icon button and label",
      html: `<p style="padding-block: 2.5rem; display: flex; gap: 2rem; justify-content: center">
  <span class="nb-tooltip-wrap">
    <button type="button" class="nb-btn nb-btn--icon nb-btn--ghost" aria-label="Billing help" aria-describedby="tip-billing">${info}</button>
    <span class="nb-tooltip" role="tooltip" id="tip-billing">Charged on the first of each month</span>
  </span>
  <span class="nb-tooltip-wrap">
    <button type="button" class="nb-btn" aria-describedby="tip-export">Export</button>
    <span class="nb-tooltip nb-tooltip--below" role="tooltip" id="tip-export">Downloads a CSV of this view</span>
  </span>
</p>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
