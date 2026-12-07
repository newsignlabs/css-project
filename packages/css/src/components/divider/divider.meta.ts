import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "divider",
  title: "Divider",
  description:
    "A separating rule: horizontal, vertical between inline items, or with a centred label.",
  className: "nb-divider",
  category: "content",
  anatomy: [{ part: "root", className: "nb-divider", element: "hr", required: true }],
  modifiers: [
    { name: "vertical", className: "nb-divider--vertical", description: "Vertical rule in a row" },
    { name: "label", className: "nb-divider--label", description: "Rule with centred text" },
    { name: "strong", className: "nb-divider--strong", description: "Higher-contrast rule" },
  ],
  sizes: [],
  states: [],
  html: { element: "hr" },
  a11y: {
    requirements: [
      'Use <hr> for a thematic break; a vertical <hr> also needs aria-orientation="vertical"',
      "A labelled divider is a <div> with text (no role), so the text is read normally",
    ],
  },
  tokens: ["--nb-color-border"],
  examples: [
    {
      title: "Horizontal and labelled",
      html: `<p>Sign in with your email.</p>
<div class="nb-divider nb-divider--label">or</div>
<p>Continue with a passkey.</p>
<hr class="nb-divider">
<p>Need help? Contact support.</p>`,
    },
    {
      title: "Vertical",
      html: `<div style="display: flex; align-items: center">
  <span>Docs</span>
  <hr class="nb-divider nb-divider--vertical" aria-orientation="vertical">
  <span>Blog</span>
  <hr class="nb-divider nb-divider--vertical" aria-orientation="vertical">
  <span>Changelog</span>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
