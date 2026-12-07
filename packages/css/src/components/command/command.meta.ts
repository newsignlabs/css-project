import { defineComponent, SINCE } from "../../meta.ts";

const search = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

export default defineComponent({
  name: "command",
  title: "Command palette",
  description:
    "The shell of a command palette: a dialog with a search field, grouped results with shortcuts, an empty state and a footer of key hints. Filtering and arrow-key selection come from a script.",
  className: "nb-command",
  category: "navigation",
  anatomy: [
    { part: "root", className: "nb-command", element: "dialog", required: true },
    {
      part: "search",
      className: "nb-command__search",
      element: "div",
      required: true,
      requiredParent: "nb-command",
    },
    {
      part: "list",
      className: "nb-command__list",
      element: "div",
      required: true,
      requiredParent: "nb-command",
    },
    { part: "group", className: "nb-command__group", element: "div", required: false },
    { part: "heading", className: "nb-command__heading", element: "p", required: false },
    { part: "item", className: "nb-command__item", element: "button", required: true },
    { part: "shortcut", className: "nb-command__shortcut", element: "kbd", required: false },
    { part: "empty", className: "nb-command__empty", element: "p", required: false },
    {
      part: "footer",
      className: "nb-command__footer",
      element: "div",
      required: false,
      requiredParent: "nb-command",
    },
  ],
  modifiers: [
    {
      name: "inline",
      className: "nb-command--inline",
      description: "In the page flow, not a dialog",
    },
  ],
  sizes: [],
  states: ["open", "hover", "focus-visible", "selected"],
  html: { element: "dialog", attributes: { "aria-label": "Command palette" } },
  a11y: {
    requirements: [
      'A <dialog aria-label="Command palette"> opened with showModal() (Esc closes it)',
      'The search <input> needs a label (aria-label is fine) and type="search"',
      'With a script: the input gets role="combobox" and aria-controls, the list role="listbox", items role="option" with aria-selected; announce the result count in a live region',
      "Without a script the results are plain buttons and links reached with Tab",
    ],
    keyboard: [
      "Ctrl/Cmd + K opens it (your script)",
      "Esc closes it and returns focus to the trigger",
    ],
  },
  tokens: ["--nb-color-surface-overlay", "--nb-elevation-5", "--nb-radius-xl"],
  examples: [
    {
      title: "Palette",
      html: `<div class="nb-command nb-command--inline" role="group" aria-label="Command palette">
  <div class="nb-command__search">${search}<input type="search" aria-label="Search commands" placeholder="Type a command or search…"></div>
  <div class="nb-command__list">
    <div class="nb-command__group" role="group" aria-labelledby="cmd-pages">
      <p class="nb-command__heading" id="cmd-pages">Pages</p>
      <a class="nb-command__item" href="#dashboard">Dashboard <kbd class="nb-command__shortcut">G D</kbd></a>
      <a class="nb-command__item" href="#settings">Settings <kbd class="nb-command__shortcut">G S</kbd></a>
    </div>
    <div class="nb-command__group" role="group" aria-labelledby="cmd-actions">
      <p class="nb-command__heading" id="cmd-actions">Actions</p>
      <button type="button" class="nb-command__item">New project <kbd class="nb-command__shortcut">N</kbd></button>
      <button type="button" class="nb-command__item">Invite people</button>
    </div>
  </div>
  <div class="nb-command__footer"><span><kbd class="nb-kbd nb-kbd--sm">↑</kbd> <kbd class="nb-kbd nb-kbd--sm">↓</kbd> to move</span><span><kbd class="nb-kbd nb-kbd--sm">Enter</kbd> to open</span><span><kbd class="nb-kbd nb-kbd--sm">Esc</kbd> to close</span></div>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
