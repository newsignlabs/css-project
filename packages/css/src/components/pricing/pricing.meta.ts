import { defineComponent, SINCE } from "../../meta.ts";

const plans = [
  {
    name: "Starter",
    amount: "$0",
    desc: "For trying things out.",
    features: ["1 project", "Community support"],
    cta: "Start free",
    featured: false,
  },
  {
    name: "Team",
    amount: "$24",
    desc: "For small teams shipping often.",
    features: ["Unlimited projects", "Shared themes", "Email support"],
    cta: "Start trial",
    featured: true,
  },
  {
    name: "Business",
    amount: "$64",
    desc: "For larger organisations.",
    features: ["Everything in Team", "Single sign-on", "Priority support"],
    cta: "Contact sales",
    featured: false,
  },
];

const plan = (
  p: (typeof plans)[number],
) => `  <li class="nb-pricing__plan${p.featured ? " nb-pricing__plan--featured" : ""}">
${p.featured ? `    <p class="nb-pricing__badge">Most popular</p>\n` : ""}    <h3 class="nb-pricing__name">${p.name}</h3>
    <p class="nb-pricing__price"><span class="nb-pricing__amount">${p.amount}</span> <span class="nb-pricing__period">per user / month</span></p>
    <p class="nb-pricing__desc">${p.desc}</p>
    <ul class="nb-pricing__features">
${p.features.map((f) => `      <li>${f}</li>`).join("\n")}
    </ul>
    <a class="nb-btn${p.featured ? " nb-btn--primary" : ""} nb-pricing__cta" href="#${p.name.toLowerCase()}">${p.cta}</a>
  </li>`;

export default defineComponent({
  name: "pricing",
  title: "Pricing",
  description:
    "Pricing plans side by side with equal heights: name, price, description, included features and a call to action. --featured highlights one plan with a badge.",
  className: "nb-pricing",
  category: "marketing",
  anatomy: [
    { part: "root", className: "nb-pricing", element: "ul", required: true },
    {
      part: "plan",
      className: "nb-pricing__plan",
      element: "li",
      required: true,
      requiredParent: "nb-pricing",
    },
    {
      part: "badge",
      className: "nb-pricing__badge",
      element: "p",
      required: false,
      requiredParent: "nb-pricing__plan",
    },
    { part: "name", className: "nb-pricing__name", element: "h3", required: true },
    { part: "price", className: "nb-pricing__price", element: "p", required: true },
    {
      part: "amount",
      className: "nb-pricing__amount",
      element: "span",
      required: true,
      requiredParent: "nb-pricing__price",
    },
    {
      part: "period",
      className: "nb-pricing__period",
      element: "span",
      required: false,
      requiredParent: "nb-pricing__price",
    },
    { part: "description", className: "nb-pricing__desc", element: "p", required: false },
    { part: "features", className: "nb-pricing__features", element: "ul", required: false },
    { part: "cta", className: "nb-pricing__cta", element: "a", required: true },
  ],
  modifiers: [
    { name: "featured", className: "nb-pricing__plan--featured", description: "Highlighted plan" },
  ],
  sizes: [],
  states: [],
  html: { element: "ul" },
  a11y: {
    requirements: [
      "Say which plan is recommended in text (the badge), not only with the border",
      "Make each call to action name its plan when the link text alone is ambiguous (e.g. aria-describedby the plan name)",
    ],
  },
  tokens: ["--nb-color-accent", "--nb-color-on-accent", "--nb-elevation-3"],
  examples: [
    {
      title: "Three plans",
      html: `<ul class="nb-pricing">
${plans.map(plan).join("\n")}
</ul>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
