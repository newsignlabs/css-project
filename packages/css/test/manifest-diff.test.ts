import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  type ApiSurface,
  announces,
  diffSurfaces,
  pendingBumps,
  surfaceOf,
  unannounced,
} from "../scripts/manifest-diff.ts";

// 001 T086 — the manifest diff that fails CI on unannounced breaking changes.

const base: ApiSurface = {
  layers: ["nb.reset", "nb.components", "nb.utilities"],
  themes: ["dark", "light"],
  styles: { neon: ["glow"] },
  variants: ["hover", "md"],
  utilities: { padding: ["p", "px"] },
  tokens: ["--nb-color-accent", "--nb-space-4"],
  components: {
    card: {
      element: "article",
      parts: {
        root: { className: "nb-card", required: true },
        body: { className: "nb-card__body", required: false },
      },
      modifiers: ["nb-card--flat"],
      sizes: ["sm"],
      states: ["hover"],
    },
  },
};
const clone = (): ApiSurface => structuredClone(base);
const versions = { newbrush: "1.2.0", "@newbrush/tokens": "1.0.0" } as const;

describe("diffSurfaces", () => {
  it("finds nothing when the surface is unchanged", () => {
    expect(diffSurfaces(base, clone())).toEqual([]);
  });

  it("treats additions as safe", () => {
    const head = clone();
    head.tokens.push("--nb-space-5");
    head.variants.push("focus");
    head.utilities.padding?.push("py");
    head.components.badge = { element: "span", parts: {}, modifiers: [], sizes: [], states: [] };
    (head.components.card as ApiSurface["components"][string]).parts.footer = {
      className: "nb-card__footer",
      required: false,
    };
    head.layers = ["nb.reset", "nb.components", "nb.styles", "nb.utilities"];
    const changes = diffSurfaces(base, head);
    expect(changes.length).toBe(6);
    expect(changes.every((c) => c.kind === "addition")).toBe(true);
  });

  it("flags removals, renames and new requirements as breaking", () => {
    const head = clone();
    head.tokens = ["--nb-color-accent"];
    head.styles.neon = [];
    head.utilities.padding = ["p"];
    const card = head.components.card as ApiSurface["components"][string];
    card.parts.body = { className: "nb-card__content", required: true };
    card.modifiers = [];
    card.element = "div";
    card.parts.media = { className: "nb-card__media", required: true };
    const breaking = diffSurfaces(base, head).filter((c) => c.kind === "breaking");
    expect(breaking.map((c) => c.what)).toEqual(
      expect.arrayContaining([
        "token removed: --nb-space-4",
        "style neon alias removed: glow",
        "utility padding class removed: px",
        "card: part body renamed nb-card__body → nb-card__content",
        "card: part body became required",
        "card modifier removed: nb-card--flat",
        "card: element changed article → div",
        "card: required part added: media",
      ]),
    );
    expect(breaking.find((c) => c.what.startsWith("token"))?.package).toBe("@newbrush/tokens");
  });

  it("flags a removed component and a reordered cascade", () => {
    const head = clone();
    delete head.components.card;
    head.layers = ["nb.reset", "nb.utilities", "nb.components"];
    const what = diffSurfaces(base, head).map((c) => `${c.kind}: ${c.what}`);
    expect(what).toContain("breaking: component removed: card");
    expect(what.some((w) => w.startsWith("breaking: layer order changed"))).toBe(true);
  });
});

describe("changeset announcements", () => {
  const files = [
    { name: "README.md", text: '---\n"newbrush": major\n---\nignored' },
    { name: "a.md", text: '---\n"newbrush": patch\n"@newbrush/tokens": minor\n---\n\nText.' },
    { name: "b.md", text: "---\nnewbrush: minor\n---\n" },
  ];

  it("reads the highest pending bump per package", () => {
    const bumps = pendingBumps(files);
    expect(bumps.get("newbrush")).toBe("minor");
    expect(bumps.get("@newbrush/tokens")).toBe("minor");
  });

  it("major always announces; minor only while the package is 0.x", () => {
    expect(announces("major", "1.4.0")).toBe(true);
    expect(announces("minor", "0.3.0")).toBe(true);
    expect(announces("minor", "1.4.0")).toBe(false);
    expect(announces("patch", "0.3.0")).toBe(false);
    expect(announces(undefined, "0.3.0")).toBe(false);
  });

  it("fails only on breaking changes without an announcement", () => {
    const head = clone();
    head.tokens = ["--nb-color-accent"];
    delete head.components.card;
    const changes = diffSurfaces(base, head);
    expect(unannounced(changes, new Map(), versions)).toHaveLength(2);
    const tokensMajor = new Map([["@newbrush/tokens", "major" as const]]);
    expect(unannounced(changes, tokensMajor, versions).map((c) => c.package)).toEqual(["newbrush"]);
    const both = new Map([
      ["@newbrush/tokens", "major" as const],
      ["newbrush", "major" as const],
    ]);
    expect(unannounced(changes, both, versions)).toEqual([]);
  });
});

describe("api-surface.json", () => {
  it("matches the built manifest (run `pnpm --filter newbrush api:update` after API changes)", () => {
    const manifest = JSON.parse(
      readFileSync(new URL("../dist/manifest.json", import.meta.url), "utf8"),
    );
    const committed = readFileSync(new URL("../api-surface.json", import.meta.url), "utf8");
    expect(committed).toBe(`${JSON.stringify(surfaceOf(manifest), null, 2)}\n`);
  });
});
