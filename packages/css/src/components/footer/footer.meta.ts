import { defineComponent, SINCE } from "../../meta.ts";

const column = (heading: string, links: string[]) => `      <div>
        <h2 class="nb-footer__heading">${heading}</h2>
        <ul class="nb-footer__links">
${links.map((l) => `          <li><a href="#${l.toLowerCase().replaceAll(" ", "-")}">${l}</a></li>`).join("\n")}
        </ul>
      </div>`;

export default defineComponent({
  name: "footer",
  title: "Footer",
  description:
    "A site footer: a brand blurb, columns of links that reflow to fit the width, and a bottom row for copyright and legal links.",
  className: "nb-footer",
  category: "marketing",
  anatomy: [
    { part: "root", className: "nb-footer", element: "footer", required: true },
    {
      part: "inner",
      className: "nb-footer__inner",
      element: "div",
      required: true,
      requiredParent: "nb-footer",
    },
    { part: "top", className: "nb-footer__top", element: "div", required: false },
    { part: "brand", className: "nb-footer__brand", element: "div", required: false },
    { part: "logo", className: "nb-footer__logo", element: "a", required: false },
    { part: "nav", className: "nb-footer__nav", element: "nav", required: false },
    { part: "heading", className: "nb-footer__heading", element: "h2", required: false },
    { part: "links", className: "nb-footer__links", element: "ul", required: false },
    { part: "bottom", className: "nb-footer__bottom", element: "div", required: false },
  ],
  modifiers: [
    {
      name: "inline",
      className: "nb-footer__links--inline",
      description: "Links in one row (legal links)",
    },
  ],
  sizes: [],
  states: [],
  html: { element: "footer" },
  a11y: {
    requirements: [
      "Use one <footer> for the page footer (it becomes the contentinfo landmark)",
      'Label the link <nav> (aria-label="Footer") so it differs from the main navigation',
    ],
  },
  tokens: ["--nb-color-surface-subtle", "--nb-color-text-muted"],
  examples: [
    {
      title: "Site footer",
      html: `<footer class="nb-footer">
  <div class="nb-footer__inner">
    <div class="nb-footer__top">
      <div class="nb-footer__brand">
        <a class="nb-footer__logo" href="#home">Product</a>
        <p>Placeholder text: one line about the company.</p>
      </div>
      <nav class="nb-footer__nav" aria-label="Footer">
${column("Product", ["Features", "Pricing", "Changelog"])}
${column("Company", ["About", "Careers", "Contact"])}
${column("Resources", ["Docs", "Guides", "Status"])}
      </nav>
    </div>
    <div class="nb-footer__bottom">
      <p>© 2026 Company name. All rights reserved.</p>
      <ul class="nb-footer__links nb-footer__links--inline" aria-label="Legal">
        <li><a href="#privacy">Privacy</a></li>
        <li><a href="#terms">Terms</a></li>
      </ul>
    </div>
  </div>
</footer>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
