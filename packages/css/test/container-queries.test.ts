import { readdir, readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

/**
 * 001 T074, the container-query audit. A component adapts to the space it is given, not to the viewport, so it works
 * the same in a sidebar, a card or a full-width page. Width-dependent components use container queries (or intrinsic
 * layouts such as flex-wrap and auto-fit grids, which need no query at all). The only viewport width queries allowed
 * are listed here with the reason.
 */
const VIEWPORT_ALLOWED: Record<string, string> = {
  toast: "the toast region is position: fixed to the viewport, so the viewport is its container",
};

/** Components that change layout with their own width, and the named container each one queries. */
const CONTAINER_QUERIED: Record<string, string> = {
  navbar: "nb-navbar",
  pagination: "nb-pagination",
  stepper: "nb-stepper",
  stat: "nb-stat",
  "description-list": "nb-dl",
  "data-table": "nb-data-table",
};

const dir = new URL("../src/components/", import.meta.url);
const names = (await readdir(dir, { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
const sources = Object.fromEntries(
  await Promise.all(
    names.map(
      async (n) =>
        [n, await readFile(new URL(`${n}/${n}.css`, dir), "utf8").catch(() => "")] as const,
    ),
  ),
);

/** `@media` preludes that test the viewport's width (width, min-width, max-width, inline-size and ranges). */
const viewportWidth = /@media[^{]*\b(?:min-|max-)?(?:width|inline-size)\b/;

describe("container-query audit (T074)", () => {
  it("no component queries the viewport width unless it is listed with a reason", () => {
    const offenders = Object.entries(sources)
      .filter(([name, css]) => viewportWidth.test(css) && !(name in VIEWPORT_ALLOWED))
      .map(([name]) => name);
    expect(offenders).toEqual([]);
  });

  it.each(Object.entries(CONTAINER_QUERIED))(
    "%s declares and queries its container %s",
    (name, container) => {
      const css = sources[name] ?? "";
      expect(css).toMatch(new RegExp(`container:\\s*${container}\\s*/\\s*inline-size`));
      expect(css).toMatch(new RegExp(`@container\\s+${container}\\s*\\(`));
    },
  );

  it("every component with an @container rule is in the audited list", () => {
    const querying = Object.entries(sources)
      .filter(([, css]) => /@container\b/.test(css))
      .map(([name]) => name)
      .sort();
    expect(querying).toEqual(Object.keys(CONTAINER_QUERIED).sort());
  });
});
