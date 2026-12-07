import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "description-list",
  title: "Description list",
  description:
    "Term and description pairs for record details and summaries. Stacked in narrow spaces, two columns once the list is wide enough.",
  className: "nb-dl",
  category: "data",
  anatomy: [
    { part: "root", className: "nb-dl", element: "dl", required: true },
    {
      part: "row",
      className: "nb-dl__row",
      element: "div",
      required: true,
      requiredParent: "nb-dl",
    },
    {
      part: "term",
      className: "nb-dl__term",
      element: "dt",
      required: true,
      requiredParent: "nb-dl__row",
    },
    {
      part: "description",
      className: "nb-dl__desc",
      element: "dd",
      required: true,
      requiredParent: "nb-dl__row",
    },
  ],
  modifiers: [{ name: "compact", className: "nb-dl--compact", description: "Tighter rows" }],
  sizes: [],
  states: [],
  html: { element: "dl" },
  a11y: {
    requirements: ["Keep each <dt> with its <dd> inside one nb-dl__row <div> (valid in a <dl>)"],
  },
  tokens: ["--nb-color-border-subtle", "--nb-color-text-muted"],
  examples: [
    {
      title: "Account details",
      html: `<dl class="nb-dl">
  <div class="nb-dl__row"><dt class="nb-dl__term">Full name</dt><dd class="nb-dl__desc">Sam Example</dd></div>
  <div class="nb-dl__row"><dt class="nb-dl__term">Email</dt><dd class="nb-dl__desc">sam@example.com</dd></div>
  <div class="nb-dl__row"><dt class="nb-dl__term">Plan</dt><dd class="nb-dl__desc"><span class="nb-badge">Team</span></dd></div>
  <div class="nb-dl__row"><dt class="nb-dl__term">About</dt><dd class="nb-dl__desc">Placeholder text for a longer description that wraps onto more than one line when space runs out.</dd></div>
</dl>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
