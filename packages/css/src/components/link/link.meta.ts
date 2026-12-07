import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "link",
  title: "Link",
  description:
    "Text links with muted and quiet variants, and a standalone link with a direction-aware arrow and a full-size hit area.",
  className: "nb-link",
  category: "actions",
  anatomy: [{ part: "root", className: "nb-link", element: "a", required: true }],
  modifiers: [
    {
      name: "muted",
      className: "nb-link--muted",
      description: "Surrounding text colour, softer underline",
    },
    {
      name: "quiet",
      className: "nb-link--quiet",
      description: "Underline only on hover (navigation, footers)",
    },
    {
      name: "standalone",
      className: "nb-link--standalone",
      description: "On its own line, with an arrow",
    },
  ],
  sizes: [],
  states: ["hover", "focus-visible", "visited"],
  html: { element: "a", attributes: { href: "#" } },
  a11y: {
    requirements: [
      'Link text says where it goes; avoid bare "click here"',
      "Links inside running text keep an underline (quiet links only where their role is obvious)",
      "A link that opens a new tab says so in its text",
    ],
    keyboard: ["Enter follows the link"],
  },
  tokens: ["--nb-color-text-link", "--nb-size-target"],
  examples: [
    {
      title: "Variants",
      html: `<p>Read the <a class="nb-link" href="#guide">getting started guide</a> or the <a class="nb-link nb-link--muted" href="#faq">FAQ</a>.</p>
<a class="nb-link nb-link--standalone" href="#pricing">See pricing</a>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
