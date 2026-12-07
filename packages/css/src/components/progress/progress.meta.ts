import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "progress",
  title: "Progress",
  description:
    "Shows how far a task has got: a native progress bar (determinate or indeterminate) in sizes and status colours, and a ring driven by --nb-progress.",
  className: "nb-progress",
  category: "feedback",
  anatomy: [
    { part: "bar", className: "nb-progress", element: "progress", required: true },
    { part: "ring", className: "nb-progress-ring", element: "div", required: false },
    { part: "ring-wrap", className: "nb-progress-ring-wrap", element: "div", required: false },
  ],
  modifiers: [
    { name: "sm", className: "nb-progress--sm", description: "Thin bar" },
    { name: "lg", className: "nb-progress--lg", description: "Thick bar" },
    { name: "success", className: "nb-progress--success", description: "Success colour" },
    { name: "warning", className: "nb-progress--warning", description: "Warning colour" },
    { name: "danger", className: "nb-progress--danger", description: "Error colour" },
    { name: "ring-lg", className: "nb-progress-ring--lg", description: "Large ring" },
  ],
  sizes: ["sm", "lg"],
  states: ["indeterminate"],
  html: { element: "progress", attributes: { max: "100" } },
  a11y: {
    requirements: [
      "Label the bar: <label for>, aria-labelledby or aria-label",
      "Leave out value for an indeterminate bar (it animates only when motion is allowed)",
      'The ring is role="progressbar" with aria-valuenow, aria-valuemin, aria-valuemax and a label; set --nb-progress to the same value',
    ],
  },
  tokens: ["--nb-color-accent", "--nb-color-surface-sunken"],
  examples: [
    {
      title: "Bars",
      html: `<div class="nb-stack">
  <div class="nb-field"><label class="nb-field__label" for="pg-upload">Uploading report.pdf (60%)</label><progress class="nb-progress" id="pg-upload" max="100" value="60">60%</progress></div>
  <div class="nb-field"><label class="nb-field__label" for="pg-storage">Storage used (92%)</label><progress class="nb-progress nb-progress--lg nb-progress--danger" id="pg-storage" max="100" value="92">92%</progress></div>
  <div class="nb-field"><label class="nb-field__label" for="pg-sync">Syncing</label><progress class="nb-progress nb-progress--sm" id="pg-sync" max="100"></progress></div>
</div>`,
    },
    {
      title: "Ring",
      html: `<div class="nb-progress-ring-wrap">
  <div class="nb-progress-ring nb-progress-ring--lg" role="progressbar" aria-label="Course completed" aria-valuenow="72" aria-valuemin="0" aria-valuemax="100" style="--nb-progress: 72"></div>
  <span aria-hidden="true">72%</span>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
