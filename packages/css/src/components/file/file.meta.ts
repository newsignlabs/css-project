import { defineComponent, SINCE } from "../../meta.ts";

export default defineComponent({
  name: "file",
  title: "File input",
  description:
    "A native file input with its selector button styled to match, plus a large dashed drop zone variant.",
  className: "nb-file",
  category: "forms",
  anatomy: [{ part: "root", className: "nb-file", element: "input", required: true }],
  modifiers: [
    { name: "dropzone", className: "nb-file--dropzone", description: "Large dashed drop target" },
  ],
  sizes: [],
  states: ["hover", "focus-visible", "invalid", "disabled"],
  html: { element: "input", attributes: { type: "file" } },
  a11y: {
    requirements: [
      "Label it with a <label for> (wrap it in nb-field) and describe accepted types and sizes in a hint",
      "Link the hint with aria-describedby",
    ],
    keyboard: ["Enter or Space opens the file picker"],
  },
  tokens: ["--nb-color-border-strong", "--nb-color-surface-subtle", "--nb-control-radius"],
  examples: [
    {
      title: "Default and drop zone",
      html: `<div class="nb-field">
  <label class="nb-field__label" for="file-avatar">Profile photo</label>
  <input class="nb-file" type="file" id="file-avatar" accept="image/*" aria-describedby="file-avatar-hint">
  <p class="nb-field__hint" id="file-avatar-hint">PNG or JPEG, up to 2 MB.</p>
</div>
<div class="nb-field">
  <label class="nb-field__label" for="file-docs">Attachments</label>
  <input class="nb-file nb-file--dropzone" type="file" id="file-docs" multiple>
</div>`,
    },
  ],
  status: "beta",
  since: SINCE,
});
