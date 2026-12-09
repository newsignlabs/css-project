import { defineConfig } from "tsup";
import { define } from "./styles.config.ts";

// Browser builds, no dependencies; the built-in style names are injected at build time (styles.config.ts).
// - ESM (dist/index.js) for bundlers: import what you need, call initAll() yourself.
// - IIFE (dist/newbrush.iife.js) for a plain <script>: window.newbrush, auto-initialised on DOMContentLoaded.
export default defineConfig([
  {
    entry: { index: "src/index.ts" },
    format: ["esm"],
    dts: true,
    clean: true,
    target: "es2022",
    platform: "browser",
    define,
  },
  {
    entry: { newbrush: "src/iife.ts" },
    format: ["iife"],
    globalName: "newbrush",
    minify: true,
    target: "es2022",
    platform: "browser",
    define,
    outExtension: () => ({ js: ".iife.js" }),
  },
]);
