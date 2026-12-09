import { defineComponent, SINCE } from "../../meta.ts";

const screenshot = `<svg viewBox="0 0 640 400" role="img" aria-label="Product dashboard preview"><rect width="640" height="400" rx="16" fill="currentColor" opacity="0.08"/><rect x="24" y="24" width="592" height="40" rx="8" fill="currentColor" opacity="0.12"/><rect x="24" y="88" width="180" height="288" rx="8" fill="currentColor" opacity="0.1"/><rect x="228" y="88" width="388" height="132" rx="8" fill="currentColor" opacity="0.14"/><rect x="228" y="244" width="182" height="132" rx="8" fill="currentColor" opacity="0.1"/><rect x="434" y="244" width="182" height="132" rx="8" fill="currentColor" opacity="0.1"/></svg>`;

export default defineComponent({
  name: "hero",
  title: "Hero",
  description:
    "The opening section of a landing page: eyebrow, headline, lead, calls to action and optional media. Content and media sit side by side when they fit; the headline scales with the hero's width.",
  className: "nb-hero",
  category: "marketing",
  anatomy: [
    { part: "root", className: "nb-hero", element: "section", required: true },
    {
      part: "inner",
      className: "nb-hero__inner",
      element: "div",
      required: true,
      requiredParent: "nb-hero",
    },
    {
      part: "content",
      className: "nb-hero__content",
      element: "div",
      required: true,
      requiredParent: "nb-hero__inner",
    },
    { part: "eyebrow", className: "nb-hero__eyebrow", element: "p", required: false },
    { part: "title", className: "nb-hero__title", element: "h1", required: true },
    { part: "lead", className: "nb-hero__lead", element: "p", required: false },
    { part: "actions", className: "nb-hero__actions", element: "div", required: false },
    {
      part: "media",
      className: "nb-hero__media",
      element: "figure",
      required: false,
      requiredParent: "nb-hero__inner",
    },
  ],
  modifiers: [
    { name: "center", className: "nb-hero--center", description: "Centred text with media below" },
  ],
  sizes: [],
  states: [],
  html: { element: "section" },
  a11y: {
    requirements: [
      "Use the page's <h1> for the headline when the hero opens the page; a hero further down (or a preview) uses <h2>",
      'Give informative media a text alternative; decorative media gets alt="" or aria-hidden',
      'Make the primary call to action a link (<a class="nb-btn">) when it navigates',
    ],
  },
  tokens: ["--nb-space-fluid-2xl", "--nb-font-size-6xl", "--nb-color-accent-text"],
  examples: [
    {
      title: "Split",
      html: `<section class="nb-hero" aria-labelledby="hero-title">
  <div class="nb-hero__inner">
    <div class="nb-hero__content">
      <p class="nb-hero__eyebrow">New in version 2</p>
      <h2 class="nb-hero__title" id="hero-title">Ship polished pages without the busywork</h2>
      <p class="nb-hero__lead">Placeholder lead text: one or two sentences on what the product does and who it is for.</p>
      <div class="nb-hero__actions">
        <a class="nb-btn nb-btn--primary nb-btn--lg" href="#start">Get started</a>
        <a class="nb-btn nb-btn--lg" href="#demo">See a demo</a>
      </div>
    </div>
    <figure class="nb-hero__media">${screenshot}</figure>
  </div>
</section>`,
    },
    {
      title: "Centred",
      html: `<section class="nb-hero nb-hero--center" aria-labelledby="hero-c-title">
  <div class="nb-hero__inner">
    <div class="nb-hero__content">
      <p class="nb-hero__eyebrow">Open source</p>
      <h2 class="nb-hero__title" id="hero-c-title">Build faster with a calm toolkit</h2>
      <p class="nb-hero__lead">Placeholder lead text for a centred hero without media.</p>
      <div class="nb-hero__actions">
        <a class="nb-btn nb-btn--primary nb-btn--lg" href="#start">Start free</a>
        <a class="nb-btn nb-btn--ghost nb-btn--lg" href="#docs">Read the docs</a>
      </div>
    </div>
  </div>
</section>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
