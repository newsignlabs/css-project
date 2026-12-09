import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "timeline",
  title: "Timeline",
  description:
    "A vertical list of dated events joined by a line, for activity feeds, histories and release notes. Markers can show a status.",
  className: "nb-timeline",
  category: "data",
  anatomy: [
    { part: "root", className: "nb-timeline", element: "ol", required: true },
    {
      part: "item",
      className: "nb-timeline__item",
      element: "li",
      required: true,
      requiredParent: "nb-timeline",
    },
    { part: "time", className: "nb-timeline__time", element: "time", required: false },
    { part: "title", className: "nb-timeline__title", element: "h3", required: true },
    { part: "body", className: "nb-timeline__body", element: "p", required: false },
  ],
  modifiers: [
    { name: "accent", className: "nb-timeline__item--accent", description: "Highlighted event" },
    { name: "success", className: "nb-timeline__item--success", description: "Completed event" },
    {
      name: "danger",
      className: "nb-timeline__item--danger",
      description: "Failed or urgent event",
    },
  ],
  sizes: [],
  states: [],
  html: { element: "ol" },
  a11y: {
    requirements: [
      "Use an <ol> in time order and a <time datetime> for each date",
      'Say a status in the text ("Deploy failed"): the marker colour is decoration',
    ],
  },
  tokens: ["--nb-color-border-strong", "--nb-color-accent"],
  examples: [
    {
      title: "Activity",
      html: `<ol class="nb-timeline">
  <li class="nb-timeline__item nb-timeline__item--success">
    <time class="nb-timeline__time" datetime="2026-03-02T09:30">2 March, 09:30</time>
    <h3 class="nb-timeline__title">Release 2.4 deployed</h3>
    <p class="nb-timeline__body">All regions are on the new version.</p>
  </li>
  <li class="nb-timeline__item nb-timeline__item--accent">
    <time class="nb-timeline__time" datetime="2026-03-01T16:05">1 March, 16:05</time>
    <h3 class="nb-timeline__title">Review approved</h3>
    <p class="nb-timeline__body">Two reviewers signed off on the change.</p>
  </li>
  <li class="nb-timeline__item">
    <time class="nb-timeline__time" datetime="2026-02-28T11:00">28 February, 11:00</time>
    <h3 class="nb-timeline__title">Change proposed</h3>
  </li>
</ol>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
