import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

/**
 * 001 T076, motion and effects (US5). Two promises are checked on the source:
 * 1. `prefers-reduced-motion: reduce` removes motion: every animation or transition that moves, scales or rotates is
 *    declared only for `no-preference`; under `reduce` what is left is nothing or an opacity cross-fade.
 * 2. `nb-reveal` never hides content a browser cannot reveal: the hidden starting state exists only inside
 *    `@supports (animation-timeline: view())` (and `no-preference`), so without scroll-driven animations content is
 *    simply visible.
 */
interface Node {
  /** "rule" (selector or at-rule with a block) or "decl". */
  kind: "rule" | "decl";
  prelude: string;
  value: string;
  children: Node[];
  parents: string[];
}

/** A small brace-matching CSS reader: enough for checking where declarations sit, not a full parser. */
function parse(css: string): Node[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out: Node[] = [];
  let i = 0;
  function block(parents: string[]): Node[] {
    const nodes: Node[] = [];
    let buf = "";
    while (i < src.length) {
      const ch = src[i++] as string;
      if (ch === "{") {
        const prelude = buf.trim();
        buf = "";
        const children = block([...parents, prelude]);
        const node: Node = { kind: "rule", prelude, value: "", children, parents };
        nodes.push(node);
        out.push(node);
      } else if (ch === "}") {
        if (buf.trim()) nodes.push(declOf(buf, parents));
        return nodes;
      } else if (ch === ";") {
        if (buf.trim()) nodes.push(declOf(buf, parents));
        buf = "";
      } else if (ch === '"' || ch === "'") {
        const end = src.indexOf(ch, i);
        buf += ch + src.slice(i, end + 1);
        i = end + 1;
      } else buf += ch;
    }
    return nodes;
  }
  function declOf(text: string, parents: string[]): Node {
    const at = text.indexOf(":");
    const node: Node = {
      kind: "decl",
      prelude: text.slice(0, at).trim(),
      value: text.slice(at + 1).trim(),
      children: [],
      parents,
    };
    out.push(node);
    return node;
  }
  block([]);
  return out;
}

const read = (rel: string) =>
  readFile(new URL(`../src/${rel}`, import.meta.url), "utf8").catch(() => "");
const motion = await read("motion/motion.css");
const reveal = await read("motion/reveal.css");
const transitions = await read("motion/transitions.css");
const effects = await read("effects/effects.css");
const tokens = await readFile(
  new URL(import.meta.resolve("@newbrush/tokens/css/tokens.css")),
  "utf8",
);

const noPreference = (p: string) => /prefers-reduced-motion:\s*no-preference/.test(p);
const reduce = (p: string) => /prefers-reduced-motion:\s*reduce/.test(p);
const timelineGate = (p: string) => /^@supports\s*\(\s*animation-timeline:\s*view\(\)\s*\)/.test(p);
const inKeyframes = (n: Node) => n.parents.some((p) => p.startsWith("@keyframes"));
/** Keyframes whose steps change only opacity: the cross-fade allowed under reduced motion. */
function fadeOnly(nodes: Node[]): Set<string> {
  const names = new Set<string>();
  for (const n of nodes) {
    if (n.kind !== "rule" || !n.prelude.startsWith("@keyframes")) continue;
    const props = n.children.flatMap((step) => step.children.map((d) => d.prelude));
    if (props.every((p) => p === "opacity")) names.add(n.prelude.replace("@keyframes", "").trim());
  }
  return names;
}

describe("motion and effects (T076)", () => {
  it("ships the motion, reveal, transitions and effects sources", () => {
    for (const [file, src] of Object.entries({ motion, reveal, transitions, effects }))
      expect(src, `${file}.css is missing`).not.toBe("");
  });

  it("has a spring easing token built with linear()", () => {
    expect(tokens).toMatch(/--nb-motion-easing-spring:\s*linear\(/);
  });

  it("defines the keyframes the animation classes use", () => {
    const names = [...motion.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
    for (const k of [
      "nb-fade",
      "nb-slide-up",
      "nb-slide-down",
      "nb-slide-start",
      "nb-slide-end",
      "nb-scale",
      "nb-pop",
    ])
      expect(names).toContain(k);
  });

  it("keyframes animate only compositor-friendly properties", () => {
    const allowed = new Set(["opacity", "translate", "scale", "rotate", "transform", "filter"]);
    for (const src of [motion, reveal, transitions])
      for (const n of parse(src))
        if (n.kind === "decl" && inKeyframes(n))
          expect(allowed, `${n.prelude} in ${n.parents.join(" > ")}`).toContain(n.prelude);
  });

  it("reduced motion removes motion: anything but a cross-fade is declared only for no-preference", () => {
    for (const src of [motion, reveal, transitions]) {
      const nodes = parse(src);
      const fades = fadeOnly([...parse(motion), ...nodes]);
      for (const n of nodes) {
        if (n.kind !== "decl" || inKeyframes(n)) continue;
        if (!/^(animation|animation-name|transition|transition-property)$/.test(n.prelude))
          continue;
        if (/^none\b/.test(n.value)) continue;
        if (n.parents.some(noPreference)) continue;
        const names = n.value.match(/\bnb-[\w-]+/g) ?? [];
        const where = `${n.prelude}: ${n.value} in ${n.parents.join(" > ")}`;
        expect(names.length, `${where} moves without a no-preference gate`).toBeGreaterThan(0);
        for (const name of names)
          expect(
            fades.has(name) || name.startsWith("nb-motion-") || name.startsWith("nb-duration"),
            where,
          ).toBe(true);
      }
    }
  });

  it("reduced motion falls back to a cross-fade or nothing for every animation class", () => {
    const nodes = parse(motion);
    const fades = fadeOnly(nodes);
    const reduced = nodes.filter(
      (n) => n.kind === "decl" && n.parents.some(reduce) && /^animation(-name)?$/.test(n.prelude),
    );
    expect(reduced.length).toBeGreaterThan(0);
    for (const n of reduced) {
      const name = n.value.match(/\bnb-[\w-]+/)?.[0];
      expect(name === undefined ? n.value.startsWith("none") : fades.has(name), n.value).toBe(true);
    }
  });

  it("nb-reveal hides nothing outside the scroll-timeline and no-preference gates", () => {
    const nodes = parse(reveal);
    const gated = (n: Node) => n.parents.some(timelineGate) && n.parents.some(noPreference);
    expect(nodes.some((n) => n.kind === "decl" && n.prelude === "animation-timeline")).toBe(true);
    for (const n of nodes) {
      if (n.kind !== "decl" || inKeyframes(n)) continue;
      const hides =
        /^(animation|animation-name|animation-timeline|animation-range)$/.test(n.prelude) ||
        (n.prelude === "opacity" && Number.parseFloat(n.value) < 1) ||
        (n.prelude === "visibility" && n.value === "hidden") ||
        /^(translate|scale|clip-path|transform)$/.test(n.prelude);
      if (hides)
        expect(gated(n), `${n.prelude}: ${n.value} in ${n.parents.join(" > ")}`).toBe(true);
    }
  });

  it("view transitions cross-fade only, and stop under reduced motion", () => {
    const nodes = parse(transitions);
    expect(transitions).toMatch(/view-transition-name/);
    const reducedVt = nodes.filter(
      (n) =>
        n.kind === "decl" &&
        n.prelude === "animation" &&
        n.parents.some(reduce) &&
        n.parents.some((p) => p.includes("::view-transition")),
    );
    expect(reducedVt.map((n) => n.value)).toContain("none");
  });

  it("effects: glass has a fallback without backdrop-filter, and forced colors keep a boundary", () => {
    for (const cls of [
      ".nb-glass",
      ".nb-mesh",
      ".nb-glow",
      ".nb-noise",
      ...[0, 1, 2, 3, 4, 5].map((n) => `.nb-elevation-${n}`),
    ])
      expect(effects).toContain(cls);
    expect(effects).toMatch(/@supports\s+not\s+\(\s*backdrop-filter:/);
    expect(effects).toMatch(/@media\s*\(\s*forced-colors:\s*active\s*\)/);
  });
});
