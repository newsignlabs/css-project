import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "code",
  title: "Code block",
  description:
    "A block of code with an optional header for the file name and actions such as a copy button. Scrolls sideways instead of wrapping.",
  className: "nb-code",
  category: "content",
  anatomy: [
    { part: "root", className: "nb-code", element: "figure", required: true },
    {
      part: "header",
      className: "nb-code__header",
      element: "figcaption",
      required: false,
      requiredParent: "nb-code",
    },
    {
      part: "body",
      className: "nb-code__body",
      element: "pre",
      required: true,
      requiredParent: "nb-code",
    },
  ],
  modifiers: [
    {
      name: "wrap",
      className: "nb-code--wrap",
      description: "Wrap long lines instead of scrolling",
    },
    { name: "inverse", className: "nb-code--inverse", description: "Dark block in any theme" },
  ],
  sizes: [],
  states: ["focus-visible"],
  html: { element: "figure" },
  a11y: {
    requirements: [
      'Give the scrolling <pre> tabindex="0" so keyboard users can scroll it',
      "Name the block with a <figcaption> header or aria-label on the figure",
      "A copy button needs a text label (visible or aria-label)",
    ],
    keyboard: ["Tab focuses the code; arrow keys scroll it"],
  },
  tokens: ["--nb-color-surface-sunken", "--nb-font-family-mono"],
  examples: [
    {
      title: "With header",
      html: `<figure class="nb-code">
  <figcaption class="nb-code__header">
    <span>newbrush.config.ts</span>
    <button type="button" class="nb-btn nb-btn--ghost nb-btn--sm">Copy</button>
  </figcaption>
  <pre class="nb-code__body" tabindex="0"><code>export default {
  content: ["src/**/*.html"],
  theme: { seeds: { brand: "#4f46e5" } },
};</code></pre>
</figure>`,
    },
    {
      title: "Inverse",
      html: `<figure class="nb-code nb-code--inverse" aria-label="Install">
  <pre class="nb-code__body" tabindex="0"><code>npm install newbrush</code></pre>
</figure>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
