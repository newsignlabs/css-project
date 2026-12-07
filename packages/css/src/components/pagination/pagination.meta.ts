import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "pagination",
  title: "Pagination",
  description:
    "Links to the pages of a long list, with previous and next. In a narrow container only previous, the current page and next remain.",
  className: "nb-pagination",
  category: "navigation",
  anatomy: [
    { part: "root", className: "nb-pagination", element: "nav", required: true },
    {
      part: "list",
      className: "nb-pagination__list",
      element: "ul",
      required: true,
      requiredParent: "nb-pagination",
    },
    { part: "link", className: "nb-pagination__link", element: "a", required: true },
    { part: "ellipsis", className: "nb-pagination__ellipsis", element: "span", required: false },
  ],
  modifiers: [],
  sizes: [],
  states: ["hover", "focus-visible", "current", "disabled"],
  html: { element: "nav", attributes: { "aria-label": "Pagination" } },
  a11y: {
    requirements: [
      'A <nav aria-label="Pagination"> (or a more specific label) around the list',
      'The current page link has aria-current="page"',
      'Name number-only links, e.g. aria-label="Page 3", and hide the ellipsis with aria-hidden="true"',
      'On the first or last page, mark the unavailable link aria-disabled="true" and drop its href',
    ],
    keyboard: ["Tab moves between page links"],
  },
  tokens: ["--nb-color-accent", "--nb-control-height-md"],
  examples: [
    {
      title: "Pages",
      html: `<nav class="nb-pagination" aria-label="Pagination">
  <ul class="nb-pagination__list">
    <li><a class="nb-pagination__link" href="#p2" rel="prev">Previous</a></li>
    <li><a class="nb-pagination__link" href="#p1" aria-label="Page 1">1</a></li>
    <li><a class="nb-pagination__link" href="#p2" aria-label="Page 2">2</a></li>
    <li><a class="nb-pagination__link" href="#p3" aria-label="Page 3" aria-current="page">3</a></li>
    <li><a class="nb-pagination__link" href="#p4" aria-label="Page 4">4</a></li>
    <li><span class="nb-pagination__ellipsis" aria-hidden="true">…</span></li>
    <li><a class="nb-pagination__link" href="#p12" aria-label="Page 12">12</a></li>
    <li><a class="nb-pagination__link" href="#p4" rel="next">Next</a></li>
  </ul>
</nav>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
