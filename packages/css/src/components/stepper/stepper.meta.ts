import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "stepper",
  title: "Stepper",
  description:
    "Progress through a multi-step task such as checkout or onboarding: numbered steps, done and current states, horizontal or vertical, and vertical automatically in a narrow container.",
  className: "nb-stepper",
  category: "navigation",
  anatomy: [
    { part: "root", className: "nb-stepper", element: "nav", required: true },
    {
      part: "list",
      className: "nb-stepper__list",
      element: "ol",
      required: true,
      requiredParent: "nb-stepper",
    },
    {
      part: "step",
      className: "nb-stepper__step",
      element: "li",
      required: true,
      requiredParent: "nb-stepper__list",
    },
    {
      part: "label",
      className: "nb-stepper__label",
      element: "span",
      required: true,
      requiredParent: "nb-stepper__step",
    },
    {
      part: "hint",
      className: "nb-stepper__hint",
      element: "span",
      required: false,
      requiredParent: "nb-stepper__step",
    },
  ],
  modifiers: [
    {
      name: "vertical",
      className: "nb-stepper--vertical",
      description: "Steps stacked vertically",
    },
    { name: "done", className: "nb-stepper__step--done", description: "A completed step" },
  ],
  sizes: [],
  states: ["done", "current"],
  html: { element: "nav", attributes: { "aria-label": "Progress" } },
  a11y: {
    requirements: [
      'An ordered list inside a <nav> (or a <div role="group">) with an aria-label',
      'The current step has aria-current="step"',
      'Say a step is done in text, e.g. a hint "Completed": the check mark is decorative',
    ],
  },
  tokens: ["--nb-color-accent", "--nb-color-border", "--nb-control-height-sm"],
  examples: [
    {
      title: "Checkout",
      html: `<nav class="nb-stepper" aria-label="Checkout progress">
  <ol class="nb-stepper__list">
    <li class="nb-stepper__step nb-stepper__step--done"><span class="nb-stepper__label">Cart</span><span class="nb-stepper__hint">Completed</span></li>
    <li class="nb-stepper__step" aria-current="step"><span class="nb-stepper__label">Shipping</span><span class="nb-stepper__hint">In progress</span></li>
    <li class="nb-stepper__step"><span class="nb-stepper__label">Payment</span></li>
    <li class="nb-stepper__step"><span class="nb-stepper__label">Review</span></li>
  </ol>
</nav>`,
    },
    {
      title: "Vertical",
      html: `<nav class="nb-stepper nb-stepper--vertical" aria-label="Setup progress">
  <ol class="nb-stepper__list">
    <li class="nb-stepper__step nb-stepper__step--done"><span class="nb-stepper__label">Create account</span><span class="nb-stepper__hint">Completed</span></li>
    <li class="nb-stepper__step" aria-current="step"><span class="nb-stepper__label">Invite your team</span><span class="nb-stepper__hint">Add people by email</span></li>
    <li class="nb-stepper__step"><span class="nb-stepper__label">Connect a repository</span></li>
  </ol>
</nav>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
