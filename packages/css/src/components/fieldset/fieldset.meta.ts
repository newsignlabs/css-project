import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "fieldset",
  title: "Fieldset",
  description:
    "A group of related controls (radio buttons, checkboxes, an address) with a legend and description, stacked or in a row, optionally boxed.",
  className: "nb-fieldset",
  category: "forms",
  anatomy: [
    { part: "root", className: "nb-fieldset", element: "fieldset", required: true },
    {
      part: "legend",
      className: "nb-fieldset__legend",
      element: "legend",
      required: true,
      requiredParent: "nb-fieldset",
    },
    {
      part: "description",
      className: "nb-fieldset__description",
      element: "p",
      required: false,
      requiredParent: "nb-fieldset",
    },
    {
      part: "options",
      className: "nb-fieldset__options",
      element: "div",
      required: false,
      requiredParent: "nb-fieldset",
    },
  ],
  modifiers: [
    { name: "inline", className: "nb-fieldset--inline", description: "Options in a wrapping row" },
    { name: "card", className: "nb-fieldset--card", description: "Boxed on a raised surface" },
  ],
  sizes: [],
  states: ["disabled", "invalid"],
  html: { element: "fieldset" },
  a11y: {
    requirements: [
      "The <legend> is the group's name and must be its first child",
      "Link the description to the group with aria-describedby on the <fieldset>",
      "Disabling the <fieldset> disables every control in it",
    ],
  },
  tokens: ["--nb-color-border", "--nb-color-text-muted"],
  examples: [
    {
      title: "Radio group",
      html: `<fieldset class="nb-fieldset" aria-describedby="fs-plan-desc">
  <legend class="nb-fieldset__legend">Billing cycle</legend>
  <p class="nb-fieldset__description" id="fs-plan-desc">You can change this at any time.</p>
  <div class="nb-fieldset__options">
    <label class="nb-check"><input type="radio" name="fs-cycle" checked> Monthly</label>
    <label class="nb-check"><input type="radio" name="fs-cycle"> Yearly (2 months free)</label>
  </div>
</fieldset>`,
    },
    {
      title: "Inline, boxed",
      html: `<fieldset class="nb-fieldset nb-fieldset--card nb-fieldset--inline">
  <legend class="nb-fieldset__legend">Notify me by</legend>
  <div class="nb-fieldset__options">
    <label class="nb-check"><input type="checkbox" checked> Email</label>
    <label class="nb-check"><input type="checkbox"> SMS</label>
    <label class="nb-check"><input type="checkbox"> Push</label>
  </div>
</fieldset>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
