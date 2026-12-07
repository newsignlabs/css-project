import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "input-group",
  title: "Input group",
  description:
    "An input joined with text add-ons and buttons into one control, such as a URL prefix, a unit, or a search button.",
  className: "nb-input-group",
  category: "forms",
  anatomy: [
    { part: "root", className: "nb-input-group", element: "div", required: true },
    {
      part: "addon",
      className: "nb-input-group__addon",
      element: "span",
      required: false,
      requiredParent: "nb-input-group",
    },
    { part: "input", className: "nb-input", element: "input", required: true },
  ],
  modifiers: [],
  sizes: [],
  states: ["focus-visible", "invalid", "disabled"],
  html: { element: "div" },
  a11y: {
    requirements: [
      "Label the input itself with <label for>; add-on text is not a label",
      "When an add-on carries meaning (a unit), repeat it in the label or link it with aria-describedby",
      "Buttons in the group need their own text or aria-label",
      'URLs, paths and codes read left to right in any language: give those add-ons and inputs dir="ltr"',
    ],
  },
  tokens: ["--nb-color-surface-subtle", "--nb-control-radius", "--nb-control-border-width"],
  examples: [
    {
      title: "Prefix and button",
      html: `<div class="nb-field">
  <label class="nb-field__label" for="ig-site">Website</label>
  <div class="nb-input-group">
    <span class="nb-input-group__addon" id="ig-site-prefix" dir="ltr">https://</span>
    <input class="nb-input" id="ig-site" dir="ltr" aria-describedby="ig-site-prefix" placeholder="example.com">
    <button type="button" class="nb-btn">Check</button>
  </div>
</div>`,
    },
    {
      title: "Unit suffix",
      html: `<div class="nb-field">
  <label class="nb-field__label" for="ig-weight">Weight (kg)</label>
  <div class="nb-input-group">
    <input class="nb-input" id="ig-weight" inputmode="decimal">
    <span class="nb-input-group__addon">kg</span>
  </div>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
