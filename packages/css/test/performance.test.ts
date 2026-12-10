import { readFileSync } from "node:fs";
import { brotliCompressSync } from "node:zlib";
import { createEngine } from "@newbrush/engine";
import { describe, expect, it } from "vitest";

/**
 * 001 T087 — performance budgets (constitution §VI). The bundle budgets are enforced by size-limit; this covers the
 * one size-limit cannot: "JIT output for a typical landing page ≤ 15 KB" (min + brotli). The page is the real
 * components' own examples: core, the landing components, and the utilities their markup uses.
 */
const dist = (p: string) => readFileSync(new URL(`../dist/${p}`, import.meta.url));
const manifest = JSON.parse(dist("manifest.json").toString()) as {
  components: { name: string; examples: { html: string }[] }[];
};
const LANDING = [
  "navbar",
  "hero",
  "logo-cloud",
  "feature-grid",
  "stat",
  "pricing",
  "testimonial",
  "accordion",
  "cta",
  "footer",
  "button",
];
const BUDGET = 15 * 1024;

describe("performance budgets (T087)", () => {
  it(`a landing page built from the components' examples stays under ${BUDGET / 1024} KB brotli`, () => {
    const html = LANDING.map((name) => {
      const c = manifest.components.find((x) => x.name === name);
      if (!c) throw new Error(`no component ${name}`);
      return c.examples.map((e) => e.html).join("\n");
    }).join("\n");
    const classes = [...html.matchAll(/class="([^"]+)"/g)].flatMap((m) =>
      (m[1] ?? "").split(/\s+/),
    );
    const utilities = classes.filter((c) => c && !c.startsWith("nb-"));
    const jit = createEngine({ content: ["test"] }).generate(utilities).css;
    const css = Buffer.concat([
      dist("newbrush-core.min.css"),
      ...LANDING.map((n) => dist(`components/${n}.min.css`)),
      Buffer.from(jit),
    ]);
    const size = brotliCompressSync(css).length;
    expect(size, `landing page CSS is ${(size / 1024).toFixed(1)} KB brotli`).toBeLessThanOrEqual(
      BUDGET,
    );
  });
});
