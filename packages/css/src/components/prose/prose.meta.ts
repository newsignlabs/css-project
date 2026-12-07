import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "prose",
  title: "Prose",
  description:
    "Readable long-form content: a comfortable line length and vertical rhythm for plain HTML such as articles, docs or CMS output.",
  className: "nb-prose",
  category: "content",
  anatomy: [{ part: "root", className: "nb-prose", element: "article", required: true }],
  modifiers: [
    { name: "sm", className: "nb-prose--sm", description: "Smaller text and tighter rhythm" },
    { name: "lg", className: "nb-prose--lg", description: "Larger text for reading-focused pages" },
    { name: "full", className: "nb-prose--full", description: "No maximum line length" },
  ],
  sizes: ["sm", "lg"],
  states: [],
  html: { element: "article" },
  a11y: {
    requirements: [
      "Keep a logical heading order inside the content (no skipped levels)",
      'Images need alt text; decorative images use alt=""',
    ],
  },
  tokens: ["--nb-size-prose", "--nb-space-fluid-sm", "--nb-font-leading-relaxed"],
  examples: [
    {
      title: "Article",
      html: `<article class="nb-prose">
  <h2>Getting started</h2>
  <p>newBrush styles plain HTML. Wrap long-form content in <code>nb-prose</code> and it gets a readable line length and an even rhythm.</p>
  <ul>
    <li>Install the package</li>
    <li>Import the stylesheet</li>
    <li>Write <a href="#guide">semantic HTML</a></li>
  </ul>
  <h3>Next steps</h3>
  <blockquote><p>Good defaults beat configuration.</p></blockquote>
  <pre tabindex="0"><code>npm install newbrush</code></pre>
</article>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
