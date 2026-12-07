import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "skeleton",
  title: "Skeleton",
  description:
    "Placeholder shapes (text lines, headings, circles, media) shown while content loads, with a soft shimmer when motion is allowed.",
  className: "nb-skeleton",
  category: "feedback",
  anatomy: [{ part: "root", className: "nb-skeleton", element: "span", required: true }],
  modifiers: [
    { name: "text", className: "nb-skeleton--text", description: "A line of text" },
    { name: "heading", className: "nb-skeleton--heading", description: "A heading line" },
    { name: "circle", className: "nb-skeleton--circle", description: "An avatar or icon" },
    { name: "rect", className: "nb-skeleton--rect", description: "Media, 16:9" },
  ],
  sizes: [],
  states: [],
  html: { element: "span", attributes: { "aria-hidden": "true" } },
  a11y: {
    requirements: [
      'Hide the shapes with aria-hidden="true" and mark the loading region aria-busy="true"',
      'Give the region a text alternative while loading, e.g. a visually hidden "Loading…" status',
    ],
  },
  tokens: ["--nb-color-surface-sunken"],
  examples: [
    {
      title: "Card loading",
      html: `<article class="nb-card" aria-busy="true" aria-label="Loading profile">
  <div class="nb-card__body">
    <div aria-hidden="true" style="display: flex; gap: 0.75rem; align-items: center; margin-block-end: 1rem">
      <span class="nb-skeleton nb-skeleton--circle"></span>
      <span class="nb-skeleton nb-skeleton--heading" style="margin: 0"></span>
    </div>
    <div aria-hidden="true">
      <span class="nb-skeleton nb-skeleton--text"></span>
      <span class="nb-skeleton nb-skeleton--text"></span>
      <span class="nb-skeleton nb-skeleton--text"></span>
    </div>
  </div>
</article>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
