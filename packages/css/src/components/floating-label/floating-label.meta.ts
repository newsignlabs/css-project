import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "floating-label",
  title: "Floating label",
  description:
    "A label inside the control that moves up when the control has focus or a value, saving vertical space in dense forms.",
  className: "nb-floating",
  category: "forms",
  anatomy: [
    { part: "root", className: "nb-floating", element: "div", required: true },
    { part: "control", className: "nb-input", element: "input", required: true },
    {
      part: "label",
      className: "nb-floating__label",
      element: "label",
      required: true,
      requiredParent: "nb-floating",
    },
  ],
  modifiers: [],
  sizes: [],
  states: ["focus", "filled", "invalid", "disabled"],
  html: { element: "div" },
  a11y: {
    requirements: [
      "The <label for> comes after the control in the source and stays the accessible name",
      'Give inputs placeholder=" " (a space) so the label can tell empty from filled',
      "Hints and errors go below the group (nb-field__hint, nb-field__error), linked with aria-describedby",
    ],
  },
  tokens: ["--nb-control-height-lg", "--nb-color-text-muted"],
  examples: [
    {
      title: "Input, select and textarea",
      html: `<div class="nb-stack">
  <div class="nb-floating">
    <input class="nb-input" id="fl-email" type="email" placeholder=" " autocomplete="email">
    <label class="nb-floating__label" for="fl-email">Email address</label>
  </div>
  <div class="nb-floating">
    <div class="nb-select"><select id="fl-plan"><option>Starter</option><option>Team</option></select></div>
    <label class="nb-floating__label" for="fl-plan">Plan</label>
  </div>
  <div class="nb-floating">
    <textarea class="nb-input" id="fl-notes" placeholder=" "></textarea>
    <label class="nb-floating__label" for="fl-notes">Notes</label>
  </div>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
