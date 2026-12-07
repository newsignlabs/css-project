import { readFile } from "node:fs/promises";
import { Manifest } from "@newbrush/schema";
import { describe, expect, it } from "vitest";

/**
 * specs/004 FR-009 (definition of done): every component looks intentional in every built-in style, through a recipe
 * or an explicit "tokens suffice" sign-off recorded in src/components/style-coverage.json. A new component without an
 * entry, or a claimed recipe the style does not have, fails here.
 */
const read = (path: string) => readFile(new URL(path, import.meta.url), "utf8");
const manifest = Manifest.parse(JSON.parse(await read("../dist/manifest.json")));
const coverage = JSON.parse(await read("../src/components/style-coverage.json")) as {
  components: Record<string, Record<string, "recipe" | "tokens">>;
};
const styles = manifest.styles.map((s) => s.name);
const css = Object.fromEntries(
  await Promise.all(styles.map(async (s) => [s, await read(`../dist/styles/${s}.css`)] as const)),
);

/** The classes a recipe may target for a component: its root, its parts and its modifiers. */
const classes = (c: Manifest["components"][number]) =>
  [
    c.className,
    ...c.anatomy.map((a) => a.className),
    ...c.modifiers.map((m) => m.className),
  ].filter((cls) => !/\s/.test(cls));
const targets = (source: string, cls: string) =>
  new RegExp(`\\.${cls.replace(/[-_]/g, (m) => `\\${m}`)}(?![\\w-])`).test(source);

describe("style coverage (FR-009)", () => {
  it("lists exactly the components in the manifest", () => {
    expect(Object.keys(coverage.components).sort()).toEqual(
      manifest.components.map((c) => c.name).sort(),
    );
  });

  for (const component of manifest.components) {
    it(`${component.name}: a recipe or sign-off in every style`, () => {
      const row = coverage.components[component.name] ?? {};
      expect(Object.keys(row).sort()).toEqual([...styles].sort());
      for (const style of styles) {
        const claimed = row[style] === "recipe";
        const found = classes(component).some((cls) => targets(css[style] ?? "", cls));
        expect(
          claimed ? found : true,
          `${component.name} × ${style}: marked "recipe" but the style does not target it`,
        ).toBe(true);
        expect(
          !claimed && found ? `${component.name} × ${style}: has a recipe, mark it "recipe"` : null,
        ).toBeNull();
      }
    });
  }
});
