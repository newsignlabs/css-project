import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "kbd",
  title: "Keyboard key",
  description: "Keyboard keys and shortcuts, such as Ctrl + K, styled as key caps.",
  className: "nb-kbd",
  category: "content",
  anatomy: [
    { part: "key", className: "nb-kbd", element: "kbd", required: true },
    { part: "combo", className: "nb-kbd-combo", element: "kbd", required: false },
  ],
  modifiers: [{ name: "sm", className: "nb-kbd--sm", description: "Smaller keys, for menus" }],
  sizes: ["sm"],
  states: [],
  html: { element: "kbd" },
  a11y: {
    requirements: [
      "Use <kbd> for keys; nest key <kbd> elements in an outer <kbd> for a combination",
      'Spell out symbols a screen reader may skip (aria-label on the combination, e.g. "Command K")',
    ],
  },
  tokens: ["--nb-color-border-strong", "--nb-font-family-mono"],
  examples: [
    {
      title: "Shortcut in text",
      html: `<p>Open the command palette with <kbd class="nb-kbd-combo"><kbd class="nb-kbd">Ctrl</kbd>+<kbd class="nb-kbd">K</kbd></kbd>, then press <kbd class="nb-kbd">Enter</kbd>.</p>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
