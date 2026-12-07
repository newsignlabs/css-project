import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "range",
  title: "Range slider",
  description:
    "A native range input with a token-styled track and thumb, keeping its built-in keyboard support.",
  className: "nb-range",
  category: "forms",
  anatomy: [{ part: "root", className: "nb-range", element: "input", required: true }],
  modifiers: [
    { name: "sm", className: "nb-range--sm", description: "Thinner track, smaller thumb" },
  ],
  sizes: ["sm"],
  states: ["hover", "focus-visible", "disabled"],
  html: { element: "input", attributes: { type: "range" } },
  a11y: {
    requirements: [
      "Label it with a <label for> (wrap it in nb-field)",
      "Show the current value as text, e.g. an <output> next to the label",
      'Use aria-valuetext when the number alone is not meaningful ("50%", "Medium")',
    ],
    keyboard: ["Arrow keys change the value by one step; Home and End jump to the ends"],
  },
  tokens: ["--nb-color-accent", "--nb-color-border", "--nb-size-target"],
  examples: [
    {
      title: "Volume",
      html: `<div class="nb-field">
  <label class="nb-field__label" for="range-volume">Volume <output for="range-volume">60</output></label>
  <input class="nb-range" type="range" id="range-volume" min="0" max="100" value="60">
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
