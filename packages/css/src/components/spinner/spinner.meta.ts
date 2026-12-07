import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "spinner",
  title: "Spinner",
  description:
    "A loading indicator in three sizes, in the accent or the surrounding text colour. It pulses instead of turning under reduced motion.",
  className: "nb-spinner",
  category: "feedback",
  anatomy: [
    { part: "root", className: "nb-spinner", element: "span", required: true },
    {
      part: "label",
      className: "nb-spinner__label",
      element: "span",
      required: true,
      requiredParent: "nb-spinner",
    },
  ],
  modifiers: [
    { name: "sm", className: "nb-spinner--sm", description: "1em, for inline text and buttons" },
    { name: "lg", className: "nb-spinner--lg", description: "Large, for empty areas" },
    { name: "current", className: "nb-spinner--current", description: "Surrounding text colour" },
  ],
  sizes: ["sm", "lg"],
  states: [],
  html: { element: "span", attributes: { role: "status" } },
  a11y: {
    requirements: [
      'role="status" with a visually hidden nb-spinner__label ("Loading…") so the state is announced',
      'Mark the region being loaded aria-busy="true"',
      "For a busy button use nb-btn with aria-busy instead",
    ],
  },
  tokens: ["--nb-color-accent"],
  examples: [
    {
      title: "Sizes",
      html: `<div style="display: flex; gap: 1.5rem; align-items: center">
  <span class="nb-spinner nb-spinner--sm" role="status"><span class="nb-spinner__label">Loading</span></span>
  <span class="nb-spinner" role="status"><span class="nb-spinner__label">Loading</span></span>
  <span class="nb-spinner nb-spinner--lg" role="status"><span class="nb-spinner__label">Loading comments</span></span>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
