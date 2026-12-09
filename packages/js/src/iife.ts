/**
 * Script-tag build (dist/newbrush.iife.js): exposes `window.newbrush` and enhances the page once the DOM is ready.
 * `<script src="…/newbrush.iife.js" defer></script>` is all a page needs.
 */
import { initAll } from "./index.ts";

export * from "./index.ts";

if (typeof document !== "undefined") {
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => initAll(), { once: true });
  else initAll();
}
