import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "stat",
  title: "Stat",
  description:
    "A key figure for dashboards: label, value, change and a hint. Tiles in an nb-stat-group flow into as many columns as fit.",
  className: "nb-stat",
  category: "data",
  anatomy: [
    { part: "group", className: "nb-stat-group", element: "dl", required: false },
    { part: "root", className: "nb-stat", element: "div", required: true },
    {
      part: "label",
      className: "nb-stat__label",
      element: "dt",
      required: true,
      requiredParent: "nb-stat",
    },
    {
      part: "value",
      className: "nb-stat__value",
      element: "dd",
      required: true,
      requiredParent: "nb-stat",
    },
    {
      part: "delta",
      className: "nb-stat__delta",
      element: "dd",
      required: false,
      requiredParent: "nb-stat",
    },
    {
      part: "help",
      className: "nb-stat__help",
      element: "dd",
      required: false,
      requiredParent: "nb-stat",
    },
  ],
  modifiers: [
    {
      name: "up",
      className: "nb-stat__delta--up",
      description: "Positive change (success colours)",
    },
    {
      name: "down",
      className: "nb-stat__delta--down",
      description: "Negative change (danger colours)",
    },
  ],
  sizes: [],
  states: [],
  html: { element: "div" },
  a11y: {
    requirements: [
      'Use a <dl> (nb-stat-group) so each label is tied to its value; one tile alone can be a <dl class="nb-stat">',
      "Write the direction in the delta text (+12%, −3%): the arrow and colour are decoration only",
    ],
  },
  tokens: ["--nb-color-surface-raised", "--nb-color-success-subtle", "--nb-color-danger-subtle"],
  examples: [
    {
      title: "Dashboard figures",
      html: `<dl class="nb-stat-group">
  <div class="nb-stat">
    <dt class="nb-stat__label">Monthly revenue</dt>
    <dd class="nb-stat__value">$48,210</dd>
    <dd class="nb-stat__delta nb-stat__delta--up">+12.4%</dd>
    <dd class="nb-stat__help">Compared with last month</dd>
  </div>
  <div class="nb-stat">
    <dt class="nb-stat__label">Active users</dt>
    <dd class="nb-stat__value">3,902</dd>
    <dd class="nb-stat__delta nb-stat__delta--down">−2.1%</dd>
    <dd class="nb-stat__help">Compared with last month</dd>
  </div>
  <div class="nb-stat">
    <dt class="nb-stat__label">Open tickets</dt>
    <dd class="nb-stat__value">17</dd>
    <dd class="nb-stat__delta">No change</dd>
  </div>
</dl>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
