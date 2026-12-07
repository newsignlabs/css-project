import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "toast",
  title: "Toast",
  description:
    "Short, non-blocking messages stacked in a fixed corner region, with a title, body, actions and a close button, in neutral and status variants.",
  className: "nb-toast",
  category: "feedback",
  anatomy: [
    { part: "region", className: "nb-toast-region", element: "section", required: true },
    { part: "root", className: "nb-toast", element: "div", required: true },
    {
      part: "title",
      className: "nb-toast__title",
      element: "p",
      required: false,
      requiredParent: "nb-toast",
    },
    {
      part: "body",
      className: "nb-toast__body",
      element: "p",
      required: false,
      requiredParent: "nb-toast",
    },
    {
      part: "actions",
      className: "nb-toast__actions",
      element: "div",
      required: false,
      requiredParent: "nb-toast",
    },
    {
      part: "close",
      className: "nb-toast__close",
      element: "button",
      required: false,
      requiredParent: "nb-toast",
    },
  ],
  modifiers: [
    { name: "success", className: "nb-toast--success", description: "Success accent" },
    { name: "warning", className: "nb-toast--warning", description: "Warning accent" },
    { name: "danger", className: "nb-toast--danger", description: "Error accent" },
    { name: "info", className: "nb-toast--info", description: "Information accent" },
    {
      name: "static",
      className: "nb-toast-region--static",
      description: "Region in the page flow",
    },
  ],
  sizes: [],
  states: [],
  html: { element: "div", attributes: { role: "status" } },
  a11y: {
    requirements: [
      'The region is a <section aria-label="Notifications"> that exists before toasts are added',
      'Each toast has role="status" (polite); use role="alert" only for urgent errors',
      "Do not put the only way to do something in a toast; keep toasts up until dismissed if they hold actions",
      "A close button needs an aria-label",
    ],
    keyboard: ["Tab reaches actions and the close button"],
  },
  tokens: ["--nb-color-surface-overlay", "--nb-elevation-3", "--nb-z-toast"],
  examples: [
    {
      title: "Stack",
      html: `<section class="nb-toast-region nb-toast-region--static" aria-label="Notifications">
  <div class="nb-toast nb-toast--success" role="status">
    <p class="nb-toast__title">Changes saved</p>
    <p class="nb-toast__body">Your theme is live on all projects.</p>
    <button type="button" class="nb-btn nb-btn--ghost nb-btn--sm nb-btn--icon nb-toast__close" aria-label="Dismiss">×</button>
  </div>
  <div class="nb-toast" role="status">
    <p class="nb-toast__title">File moved to trash</p>
    <div class="nb-toast__actions"><button type="button" class="nb-btn nb-btn--sm">Undo</button></div>
    <button type="button" class="nb-btn nb-btn--ghost nb-btn--sm nb-btn--icon nb-toast__close" aria-label="Dismiss">×</button>
  </div>
</section>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
