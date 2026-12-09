import { defineComponent, SINCE } from "../../meta.ts";

const logo = (n: number, shape: string) =>
  `<svg viewBox="0 0 140 32" role="img" aria-label="Company ${n}"><g fill="currentColor">${shape}<rect x="40" y="10" width="${60 + n * 8}" height="12" rx="3"/></g></svg>`;

const shapes = [
  '<circle cx="16" cy="16" r="12"/>',
  '<rect x="4" y="4" width="24" height="24" rx="6"/>',
  '<path d="M16 3 29 28H3z"/>',
  '<path d="M4 16a12 12 0 0 1 24 0z"/><rect x="4" y="18" width="24" height="10" rx="2"/>',
];

export default defineComponent({
  name: "logo-cloud",
  title: "Logo cloud",
  description:
    "A row of customer or partner logos that wraps and centres. Image logos are muted to grey until hovered; inline SVG logos take the text colour.",
  className: "nb-logos",
  category: "marketing",
  anatomy: [
    { part: "root", className: "nb-logos", element: "section", required: true },
    { part: "title", className: "nb-logos__title", element: "h2", required: false },
    {
      part: "list",
      className: "nb-logos__list",
      element: "ul",
      required: true,
      requiredParent: "nb-logos",
    },
    {
      part: "item",
      className: "nb-logos__item",
      element: "li",
      required: true,
      requiredParent: "nb-logos__list",
    },
  ],
  modifiers: [],
  sizes: [],
  states: [],
  html: { element: "section" },
  a11y: {
    requirements: [
      'Give every logo a text alternative with the organisation\'s name (alt, or role="img" and aria-label on SVG)',
      "Only show logos you have permission to use",
    ],
  },
  tokens: ["--nb-logo-height", "--nb-color-text-muted"],
  examples: [
    {
      title: "Trusted by",
      html: `<section class="nb-logos" aria-labelledby="logos-title">
  <h2 class="nb-logos__title" id="logos-title">Trusted by teams at</h2>
  <ul class="nb-logos__list">
${shapes.map((s, i) => `    <li class="nb-logos__item">${logo(i + 1, s)}</li>`).join("\n")}
  </ul>
</section>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
