import { defineComponent, SINCE } from "../../meta.ts";

const icon = (d: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const items = [
  [
    "M13 2 3 14h9l-1 8 10-12h-9z",
    "Fast by default",
    "Placeholder text: one sentence on why this matters to the reader.",
  ],
  [
    "M12 3 4 7v6c0 4 3.5 7 8 8 4.5-1 8-4 8-8V7z",
    "Accessible",
    "Placeholder text: one sentence on why this matters to the reader.",
  ],
  [
    "M4 6h16M4 12h16M4 18h10",
    "Themeable",
    "Placeholder text: one sentence on why this matters to the reader.",
  ],
] as const;

const list = (cls: string) => `<ul class="nb-features${cls}">
${items
  .map(
    ([d, title, body]) => `  <li class="nb-features__item">
    <div class="nb-features__icon">${icon(d)}</div>
    <h3 class="nb-features__title">${title}</h3>
    <p class="nb-features__body">${body}</p>
  </li>`,
  )
  .join("\n")}
</ul>`;

export default defineComponent({
  name: "feature-grid",
  title: "Feature grid",
  description:
    "Product features in as many columns as fit, each with an icon, a title and a sentence. --cards frames each feature.",
  className: "nb-features",
  category: "marketing",
  anatomy: [
    { part: "root", className: "nb-features", element: "ul", required: true },
    {
      part: "item",
      className: "nb-features__item",
      element: "li",
      required: true,
      requiredParent: "nb-features",
    },
    { part: "icon", className: "nb-features__icon", element: "div", required: false },
    { part: "title", className: "nb-features__title", element: "h3", required: true },
    { part: "body", className: "nb-features__body", element: "p", required: false },
  ],
  modifiers: [
    {
      name: "cards",
      className: "nb-features--cards",
      description: "Each feature in a framed card",
    },
  ],
  sizes: [],
  states: [],
  html: { element: "ul" },
  a11y: {
    requirements: [
      "Use a heading level that follows the section heading above the grid",
      'Icons are decorative (aria-hidden="true")',
    ],
  },
  tokens: ["--nb-color-accent-subtle", "--nb-space-fluid-lg"],
  examples: [
    { title: "Three features", html: list("") },
    { title: "Cards", html: list(" nb-features--cards") },
  ],
  status: "beta",
  since: SINCE,
});
