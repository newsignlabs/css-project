import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "cta",
  title: "Call to action",
  description:
    "A band that asks for one action: a short pitch beside its buttons, wrapping below them when space runs out. --accent fills it with the accent colour.",
  className: "nb-cta",
  category: "marketing",
  anatomy: [
    { part: "root", className: "nb-cta", element: "section", required: true },
    {
      part: "content",
      className: "nb-cta__content",
      element: "div",
      required: true,
      requiredParent: "nb-cta",
    },
    { part: "title", className: "nb-cta__title", element: "h2", required: true },
    { part: "body", className: "nb-cta__body", element: "p", required: false },
    {
      part: "actions",
      className: "nb-cta__actions",
      element: "div",
      required: true,
      requiredParent: "nb-cta",
    },
  ],
  modifiers: [
    { name: "accent", className: "nb-cta--accent", description: "Accent background" },
    { name: "center", className: "nb-cta--center", description: "Centred, actions below" },
  ],
  sizes: [],
  states: [],
  html: { element: "section" },
  a11y: {
    requirements: [
      "Name the section with aria-labelledby pointing at its title",
      "On --accent, use default (not primary) buttons so they stand out from the band",
    ],
  },
  tokens: ["--nb-color-surface-subtle", "--nb-color-accent", "--nb-color-on-accent"],
  examples: [
    {
      title: "Band",
      html: `<section class="nb-cta" aria-labelledby="cta-title">
  <div class="nb-cta__content">
    <h2 class="nb-cta__title" id="cta-title">Ready to start?</h2>
    <p class="nb-cta__body">Placeholder text: one sentence that removes the last doubt.</p>
  </div>
  <div class="nb-cta__actions">
    <a class="nb-btn" href="#sales">Talk to us</a>
    <a class="nb-btn nb-btn--primary" href="#start">Get started</a>
  </div>
</section>`,
    },
    {
      title: "Accent, centred",
      html: `<section class="nb-cta nb-cta--accent nb-cta--center" aria-labelledby="cta-a-title">
  <div class="nb-cta__content">
    <h2 class="nb-cta__title" id="cta-a-title">Try it free for 14 days</h2>
    <p class="nb-cta__body">No card needed. Cancel any time.</p>
  </div>
  <div class="nb-cta__actions">
    <a class="nb-btn" href="#start">Start your trial</a>
  </div>
</section>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
