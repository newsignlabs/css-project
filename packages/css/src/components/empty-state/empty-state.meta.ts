import { defineComponent, SINCE } from "../../meta.ts";

const folder = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;

export default defineComponent({
  name: "empty-state",
  title: "Empty state",
  description:
    "What to show when there is nothing yet: an icon, a title, a short explanation and the action that fills the space.",
  className: "nb-empty",
  category: "feedback",
  anatomy: [
    { part: "root", className: "nb-empty", element: "section", required: true },
    { part: "icon", className: "nb-empty__icon", element: "div", required: false },
    { part: "title", className: "nb-empty__title", element: "h2", required: true },
    { part: "body", className: "nb-empty__body", element: "p", required: false },
    { part: "actions", className: "nb-empty__actions", element: "div", required: false },
  ],
  modifiers: [
    {
      name: "bordered",
      className: "nb-empty--bordered",
      description: "Dashed frame around the area",
    },
  ],
  sizes: [],
  states: [],
  html: { element: "section" },
  a11y: {
    requirements: [
      "Use a heading at the right level for the page for the title",
      'The icon is decorative (aria-hidden="true")',
      "Say what the user can do next, and make that the primary action",
    ],
  },
  tokens: ["--nb-color-surface-subtle", "--nb-color-text-muted"],
  examples: [
    {
      title: "No projects",
      html: `<section class="nb-empty nb-empty--bordered" aria-labelledby="empty-title">
  <div class="nb-empty__icon">${folder}</div>
  <h2 class="nb-empty__title" id="empty-title">No projects yet</h2>
  <p class="nb-empty__body">Projects hold your pages and themes. Create one to get started, or import an existing site.</p>
  <div class="nb-empty__actions">
    <button type="button" class="nb-btn nb-btn--primary">New project</button>
    <button type="button" class="nb-btn">Import</button>
  </div>
</section>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
