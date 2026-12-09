import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "testimonial",
  title: "Testimonial",
  description:
    "A customer quote with the person's name, role and avatar. Line several up in an nb-testimonial-grid; --plain drops the frame.",
  className: "nb-testimonial",
  category: "marketing",
  anatomy: [
    { part: "root", className: "nb-testimonial", element: "figure", required: true },
    {
      part: "quote",
      className: "nb-testimonial__quote",
      element: "blockquote",
      required: true,
      requiredParent: "nb-testimonial",
    },
    {
      part: "author",
      className: "nb-testimonial__author",
      element: "figcaption",
      required: true,
      requiredParent: "nb-testimonial",
    },
    { part: "name", className: "nb-testimonial__name", element: "span", required: true },
    { part: "role", className: "nb-testimonial__role", element: "span", required: false },
    { part: "grid", className: "nb-testimonial-grid", element: "ul", required: false },
  ],
  modifiers: [
    { name: "plain", className: "nb-testimonial--plain", description: "No frame or padding" },
  ],
  sizes: [],
  states: [],
  html: { element: "figure" },
  a11y: {
    requirements: [
      "Use <figure> with the quote in <blockquote> and the attribution in <figcaption>",
      "Only publish real quotes with the person's permission",
    ],
  },
  tokens: ["--nb-color-surface-raised", "--nb-radius-xl"],
  examples: [
    {
      title: "Two testimonials",
      html: `<ul class="nb-testimonial-grid">
  <li>
    <figure class="nb-testimonial">
      <blockquote class="nb-testimonial__quote"><p>Placeholder testimonial. Describe the result a customer got, in their own words, in two or three sentences.</p></blockquote>
      <figcaption class="nb-testimonial__author">
        <span class="nb-avatar" aria-hidden="true">CN</span>
        <span><span class="nb-testimonial__name">Customer name</span><span class="nb-testimonial__role">Role, Company</span></span>
      </figcaption>
    </figure>
  </li>
  <li>
    <figure class="nb-testimonial">
      <blockquote class="nb-testimonial__quote"><p>Another placeholder testimonial, shorter this time.</p></blockquote>
      <figcaption class="nb-testimonial__author">
        <span class="nb-avatar" aria-hidden="true">AB</span>
        <span><span class="nb-testimonial__name">Another customer</span><span class="nb-testimonial__role">Role, Company</span></span>
      </figcaption>
    </figure>
  </li>
</ul>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
