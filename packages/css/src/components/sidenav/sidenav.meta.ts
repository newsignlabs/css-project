import { defineComponent, SINCE } from "../../meta.ts";

const icon = (d: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const home = icon("M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z");
const inbox = icon("M4 4h16v16H4zM4 14h5l1 2h4l1-2h5");
const chart = icon("M5 20V10M12 20V4M19 20v-7");
const gear = icon("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2");

const links = (rail = false) => `
  <div class="nb-sidenav__section">
    <p class="nb-sidenav__heading" id="${rail ? "sn-rail" : "sn"}-ws">Workspace</p>
    <ul class="nb-sidenav__list" aria-labelledby="${rail ? "sn-rail" : "sn"}-ws">
      <li><a class="nb-sidenav__link" href="#home" aria-current="page">${home}<span class="nb-sidenav__text">Home</span></a></li>
      <li><a class="nb-sidenav__link" href="#inbox">${inbox}<span class="nb-sidenav__text">Inbox</span><span class="nb-sidenav__meta">12</span></a></li>
      <li><a class="nb-sidenav__link" href="#reports">${chart}<span class="nb-sidenav__text">Reports</span></a></li>
    </ul>
  </div>
  <div class="nb-sidenav__section">
    <ul class="nb-sidenav__list">
      <li><a class="nb-sidenav__link" href="#settings">${gear}<span class="nb-sidenav__text">Settings</span></a></li>
    </ul>
  </div>`;

export default defineComponent({
  name: "sidenav",
  title: "Side navigation",
  description:
    "Side navigation for app shells: sections of links with icons, counts and a current page, plus an icon-only rail. Place it in the nb-sidebar layout.",
  className: "nb-sidenav",
  category: "navigation",
  anatomy: [
    { part: "root", className: "nb-sidenav", element: "nav", required: true },
    { part: "section", className: "nb-sidenav__section", element: "div", required: false },
    { part: "heading", className: "nb-sidenav__heading", element: "p", required: false },
    { part: "list", className: "nb-sidenav__list", element: "ul", required: true },
    { part: "link", className: "nb-sidenav__link", element: "a", required: true },
    {
      part: "text",
      className: "nb-sidenav__text",
      element: "span",
      required: true,
      requiredParent: "nb-sidenav__link",
    },
    { part: "meta", className: "nb-sidenav__meta", element: "span", required: false },
  ],
  modifiers: [
    {
      name: "rail",
      className: "nb-sidenav--rail",
      description: "Icon-only rail; labels stay available to screen readers",
    },
  ],
  sizes: [],
  states: ["hover", "focus-visible", "current"],
  html: { element: "nav", attributes: { "aria-label": "Main" } },
  a11y: {
    requirements: [
      'A <nav> with an aria-label ("Main") so it is a named landmark',
      'The current page link has aria-current="page"',
      "Keep the text label in every link (nb-sidenav__text): the rail hides it visually only",
      "Name a section's list with aria-labelledby pointing at its heading",
    ],
    keyboard: ["Tab moves between links"],
  },
  tokens: ["--nb-color-accent-subtle", "--nb-control-height-md"],
  examples: [
    {
      title: "Sections",
      html: `<nav class="nb-sidenav" aria-label="Main" style="max-inline-size: 16rem">${links()}
</nav>`,
    },
    {
      title: "Rail",
      html: `<nav class="nb-sidenav nb-sidenav--rail" aria-label="Main">${links(true)}
</nav>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
