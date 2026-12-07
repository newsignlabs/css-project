import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "blockquote",
  title: "Blockquote",
  description: "A quotation with its source, as a side-ruled quote or a large centred pull quote.",
  className: "nb-blockquote",
  category: "content",
  anatomy: [
    { part: "root", className: "nb-blockquote", element: "figure", required: true },
    {
      part: "quote",
      className: "nb-blockquote__quote",
      element: "blockquote",
      required: true,
      requiredParent: "nb-blockquote",
    },
    {
      part: "cite",
      className: "nb-blockquote__cite",
      element: "figcaption",
      required: false,
      requiredParent: "nb-blockquote",
    },
  ],
  modifiers: [
    { name: "pull", className: "nb-blockquote--pull", description: "Large centred pull quote" },
  ],
  sizes: [],
  states: [],
  html: { element: "figure" },
  a11y: {
    requirements: [
      "Put the quotation in <blockquote> and its source in <figcaption>, outside the quote",
      "Use <cite> for the title of a work, not for a person's name alone",
    ],
  },
  tokens: ["--nb-color-accent", "--nb-font-family-serif"],
  examples: [
    {
      title: "Quote with source",
      html: `<figure class="nb-blockquote">
  <blockquote class="nb-blockquote__quote"><p>Quoted text goes here, set slightly larger than the body copy around it.</p></blockquote>
  <figcaption class="nb-blockquote__cite">Author name, <cite>Title of the work</cite></figcaption>
</figure>`,
    },
    {
      title: "Pull quote",
      html: `<figure class="nb-blockquote nb-blockquote--pull">
  <blockquote class="nb-blockquote__quote"><p>A short line worth repeating.</p></blockquote>
  <figcaption class="nb-blockquote__cite">Author name</figcaption>
</figure>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
