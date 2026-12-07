import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "drawer",
  title: "Drawer",
  description:
    "A panel that slides in from the end or start edge, or up from the bottom as a sheet. Built on <dialog>, so focus, Esc and the backdrop come from the browser.",
  className: "nb-drawer",
  category: "overlay",
  anatomy: [
    { part: "root", className: "nb-drawer", element: "dialog", required: true },
    {
      part: "header",
      className: "nb-drawer__header",
      element: "header",
      required: false,
      requiredParent: "nb-drawer",
    },
    { part: "title", className: "nb-drawer__title", element: "h2", required: false },
    {
      part: "body",
      className: "nb-drawer__body",
      element: "div",
      required: true,
      requiredParent: "nb-drawer",
    },
    {
      part: "footer",
      className: "nb-drawer__footer",
      element: "footer",
      required: false,
      requiredParent: "nb-drawer",
    },
  ],
  modifiers: [
    {
      name: "start",
      className: "nb-drawer--start",
      description: "From the start edge (left in LTR)",
    },
    { name: "bottom", className: "nb-drawer--bottom", description: "Bottom sheet" },
    { name: "lg", className: "nb-drawer--lg", description: "Wider panel" },
    {
      name: "static",
      className: "nb-drawer--static",
      description: "In the page flow, for previews",
    },
  ],
  sizes: ["lg"],
  states: ["open"],
  html: { element: "dialog" },
  a11y: {
    requirements: [
      'Open it with showModal() or <button commandfor="id" command="show-modal"> so focus moves in and the page is inert',
      "Name it with aria-labelledby pointing at its title",
      'A close button (in a <form method="dialog">) with an aria-label; Esc also closes it',
      "Focus returns to the opening button when it closes (@newbrush/js ensures this everywhere)",
    ],
    keyboard: ["Esc closes the drawer", "Tab stays inside while it is open"],
  },
  tokens: ["--nb-color-surface-overlay", "--nb-elevation-5", "--nb-drawer-size"],
  examples: [
    {
      title: "Filters panel (shown open, in the page flow)",
      html: `<dialog class="nb-drawer nb-drawer--static" open aria-labelledby="dr-title">
  <header class="nb-drawer__header">
    <h2 class="nb-drawer__title" id="dr-title">Filters</h2>
    <form method="dialog"><button class="nb-btn nb-btn--ghost nb-btn--icon" type="submit" aria-label="Close filters">×</button></form>
  </header>
  <div class="nb-drawer__body">
    <fieldset class="nb-fieldset">
      <legend class="nb-fieldset__legend">Status</legend>
      <div class="nb-fieldset__options">
        <label class="nb-check"><input type="checkbox" checked> Active</label>
        <label class="nb-check"><input type="checkbox"> Archived</label>
      </div>
    </fieldset>
  </div>
  <form class="nb-drawer__footer" method="dialog">
    <button class="nb-btn" type="submit" value="reset">Reset</button>
    <button class="nb-btn nb-btn--primary" type="submit" value="apply">Apply</button>
  </form>
</dialog>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
