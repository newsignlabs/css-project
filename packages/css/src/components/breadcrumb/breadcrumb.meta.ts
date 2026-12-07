import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "breadcrumb",
  title: "Breadcrumb",
  description:
    "Shows where the page sits in the site as a trail of links ending in the current page.",
  className: "nb-breadcrumb",
  category: "navigation",
  anatomy: [
    { part: "root", className: "nb-breadcrumb", element: "nav", required: true },
    {
      part: "list",
      className: "nb-breadcrumb__list",
      element: "ol",
      required: true,
      requiredParent: "nb-breadcrumb",
    },
    {
      part: "item",
      className: "nb-breadcrumb__item",
      element: "li",
      required: true,
      requiredParent: "nb-breadcrumb__list",
    },
  ],
  modifiers: [],
  sizes: [],
  states: ["hover", "focus-visible", "current"],
  html: { element: "nav", attributes: { "aria-label": "Breadcrumb" } },
  a11y: {
    requirements: [
      'A <nav aria-label="Breadcrumb"> around an ordered list',
      'The last item is the current page: a link or text with aria-current="page"',
      "Separators are drawn by CSS and hidden from assistive technology",
    ],
  },
  tokens: ["--nb-color-text-muted", "--nb-size-target"],
  examples: [
    {
      title: "Trail",
      html: `<nav class="nb-breadcrumb" aria-label="Breadcrumb">
  <ol class="nb-breadcrumb__list">
    <li class="nb-breadcrumb__item"><a href="#home">Home</a></li>
    <li class="nb-breadcrumb__item"><a href="#docs">Docs</a></li>
    <li class="nb-breadcrumb__item"><a href="#components">Components</a></li>
    <li class="nb-breadcrumb__item"><span aria-current="page">Breadcrumb</span></li>
  </ol>
</nav>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
