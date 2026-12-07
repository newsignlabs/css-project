import { defineComponent, SINCE } from "../../meta.ts";

const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23cbd5e1'/%3E%3Ccircle cx='20' cy='16' r='7' fill='%2364748b'/%3E%3Cpath d='M6 40a14 14 0 0 1 28 0' fill='%2364748b'/%3E%3C/svg%3E";

export default defineComponent({
  name: "avatar",
  title: "Avatar",
  description:
    "A person or entity shown as a photo or initials, with sizes, a square shape, a status dot and overlapping groups.",
  className: "nb-avatar",
  category: "content",
  anatomy: [
    { part: "root", className: "nb-avatar", element: "span", required: true },
    {
      part: "status",
      className: "nb-avatar__status",
      element: "span",
      required: false,
      requiredParent: "nb-avatar",
    },
    { part: "group", className: "nb-avatar-group", element: "ul", required: false },
  ],
  modifiers: [
    { name: "sm", className: "nb-avatar--sm", description: "Small (control height sm)" },
    { name: "lg", className: "nb-avatar--lg", description: "Large (control height lg)" },
    { name: "xl", className: "nb-avatar--xl", description: "Extra large, for profiles" },
    {
      name: "square",
      className: "nb-avatar--square",
      description: "Rounded square, for teams and apps",
    },
    { name: "online", className: "nb-avatar__status--online", description: "Green status dot" },
    { name: "busy", className: "nb-avatar__status--busy", description: "Red status dot" },
    { name: "away", className: "nb-avatar__status--away", description: "Amber status dot" },
  ],
  sizes: ["sm", "lg", "xl"],
  states: [],
  html: { element: "span" },
  a11y: {
    requirements: [
      'A photo needs alt text naming the person (or alt="" when the name is next to it)',
      'Initials need role="img" and an aria-label with the full name',
      'A status dot needs role="img" and an aria-label ("Online"); colour alone is not enough',
    ],
  },
  tokens: ["--nb-color-accent-subtle", "--nb-color-accent-text", "--nb-control-height-md"],
  examples: [
    {
      title: "Photo, initials and status",
      html: `<div style="display: flex; gap: 0.75rem; align-items: center">
  <span class="nb-avatar nb-avatar--lg"><img src="${photo}" alt="Sam Rivera"></span>
  <span class="nb-avatar" role="img" aria-label="Jordan Lee">JL</span>
  <span class="nb-avatar nb-avatar--sm nb-avatar--square" role="img" aria-label="Design team">DT</span>
  <span class="nb-avatar nb-avatar--xl" role="img" aria-label="Alex Kim, online">AK<span class="nb-avatar__status nb-avatar__status--online"></span></span>
</div>`,
    },
    {
      title: "Group",
      html: `<ul class="nb-avatar-group" aria-label="Project members">
  <li><span class="nb-avatar" role="img" aria-label="Jordan Lee">JL</span></li>
  <li><span class="nb-avatar" role="img" aria-label="Alex Kim">AK</span></li>
  <li><span class="nb-avatar" role="img" aria-label="Sam Rivera">SR</span></li>
  <li><span class="nb-avatar" role="img" aria-label="3 more members">+3</span></li>
</ul>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
