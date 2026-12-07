import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "popover",
  title: "Popover",
  description:
    "A floating panel of rich content, such as a short form or details, in a native popover placed next to its trigger. Light dismiss and Esc come from the browser.",
  className: "nb-popover",
  category: "overlay",
  anatomy: [
    { part: "root", className: "nb-popover", element: "div", required: true },
    {
      part: "header",
      className: "nb-popover__header",
      element: "div",
      required: false,
      requiredParent: "nb-popover",
    },
    { part: "title", className: "nb-popover__title", element: "h2", required: false },
    {
      part: "body",
      className: "nb-popover__body",
      element: "div",
      required: true,
      requiredParent: "nb-popover",
    },
    {
      part: "footer",
      className: "nb-popover__footer",
      element: "div",
      required: false,
      requiredParent: "nb-popover",
    },
  ],
  modifiers: [
    {
      name: "start",
      className: "nb-popover--start",
      description: "Aligned to the trigger's start edge",
    },
    {
      name: "inline",
      className: "nb-popover--inline",
      description: "In the page flow, not a popover",
    },
  ],
  sizes: [],
  states: ["popover-open"],
  html: { element: "div", attributes: { popover: "" } },
  a11y: {
    requirements: [
      'Open it with a <button popovertarget="id">; the button gets aria-expanded from the browser',
      'Give it role="dialog" and name it with aria-labelledby (its title) when it holds more than a sentence',
      "Use nb-modal instead when the content must be answered before continuing",
    ],
    keyboard: ["Enter or Space on the trigger toggles it", "Esc closes it"],
  },
  tokens: ["--nb-color-surface-overlay", "--nb-elevation-3", "--nb-radius-lg"],
  examples: [
    {
      title: "Share",
      html: `<button type="button" class="nb-btn" popovertarget="pop-share">Share</button>
<div class="nb-popover" id="pop-share" popover role="dialog" aria-labelledby="pop-share-title">
  <div class="nb-popover__header"><h2 class="nb-popover__title" id="pop-share-title">Share this page</h2></div>
  <div class="nb-popover__body">
    <div class="nb-field"><label class="nb-field__label" for="pop-share-link">Link</label><input class="nb-input" id="pop-share-link" value="https://example.com/p/42" readonly dir="ltr"></div>
  </div>
</div>`,
    },
    {
      title: "Inline",
      html: `<div class="nb-popover nb-popover--inline" role="group" aria-labelledby="pop-inline-title">
  <div class="nb-popover__header"><h2 class="nb-popover__title" id="pop-inline-title">Rename file</h2></div>
  <div class="nb-popover__body">
    <div class="nb-field"><label class="nb-field__label" for="pop-name">Name</label><input class="nb-input" id="pop-name" value="report-final.pdf"></div>
  </div>
  <div class="nb-popover__footer"><button type="button" class="nb-btn nb-btn--sm">Cancel</button><button type="button" class="nb-btn nb-btn--primary nb-btn--sm">Save</button></div>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
