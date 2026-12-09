import { transform } from "lightningcss";
import { describe, expect, it } from "vitest";
import { type Grammar, validateArbitrary } from "../src/validate.ts";

/**
 * 001 T089 — security review of the arbitrary-value validator: 1,000,000 seeded cases (NB_FUZZ_CASES overrides).
 * Arbitrary values (`w-[…]`, `bg-[…]`) are the one place user text reaches the generated CSS, so whatever the validator
 * accepts must stay a single value inside its declaration: no new declaration, rule, at-rule, comment, string, URL
 * or script, and no input may make it throw or take long.
 */
const CASES = Number(process.env.NB_FUZZ_CASES ?? 1_000_000);
const GRAMMARS: Grammar[] = [
  "length",
  "color",
  "percentage",
  "number",
  "time",
  "image-safe",
  "grid-template",
  "ident",
];

/** Deterministic PRNG (mulberry32), so a failure reproduces from its case number. */
function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");
const EXOTIC = [
  "\u0000",
  "\t",
  "\n",
  "\r",
  "\f",
  " ",
  " ",
  "​",
  "﻿",
  "；",
  "｛",
  "＜",
  "ｅ",
  "😀",
  "\\3b",
  "\\7d",
  "\\",
];
/** Fragments that are valid CSS on their own, so random joins reach deep into each grammar. */
const FRAGMENTS = [
  "1",
  "0",
  "-2",
  ".5",
  "37",
  "1e3",
  "px",
  "rem",
  "ch",
  "%",
  "vi",
  "cqi",
  "ms",
  "s",
  "fr",
  "#fff",
  "#ff00aa",
  "red",
  "transparent",
  "currentcolor",
  "calc(",
  "min(",
  "max(",
  "clamp(",
  "var(--a",
  "var(--brand-1,",
  "rgb(",
  "oklch(",
  "color-mix(in oklch,",
  "light-dark(",
  "linear-gradient(",
  "radial-gradient(",
  "repeat(",
  "minmax(",
  "fit-content(",
  "to right",
  "auto",
  "subgrid",
  ")",
  "(",
  ",",
  " ",
  "_",
  "+",
  "-",
  "*",
  "/",
];
/** Known injection shapes: each must always be rejected, alone or embedded. */
const PAYLOADS = [
  ";",
  "}",
  "{",
  "}body{color:red",
  ";color:red",
  "/*",
  "*/",
  "url(",
  "url(https://example.invalid/x.png)",
  "image(",
  "image-set(",
  "expression(",
  "javascript:",
  "@import",
  "@media",
  "</style>",
  "<script>",
  '"',
  "'",
  "`",
  "!important",
  "\\",
  "\\3b",
  "\\7d",
  "\\a",
  "&",
  "$",
  "attr(",
  "env(",
];

function generate(rand: () => number): string {
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)] as T;
  const mode = rand();
  let v = "";
  if (mode < 0.25) {
    // Random printable ASCII, sometimes with exotic characters.
    const n = 1 + Math.floor(rand() * 60);
    for (let i = 0; i < n; i++) v += rand() < 0.95 ? pick([...ASCII]) : pick(EXOTIC);
  } else if (mode < 0.8) {
    // Grammar-shaped joins of valid fragments, sometimes with a payload spliced in.
    const n = 1 + Math.floor(rand() * 14);
    for (let i = 0; i < n; i++) v += rand() < 0.07 ? pick(PAYLOADS) : pick(FRAGMENTS);
    if (rand() < 0.6) v += ")".repeat(Math.floor(rand() * 4));
  } else if (mode < 0.9) {
    // Deep nesting and long inputs (regex and recursion stress).
    const depth = Math.floor(rand() * 120);
    v = `${"calc(".repeat(depth)}1px${")".repeat(depth + (rand() < 0.5 ? 0 : 1))}`;
    if (rand() < 0.5) v = `${pick(FRAGMENTS)}${"1".repeat(Math.floor(rand() * 400))}`;
  } else {
    // Payload alone or embedded in an otherwise valid value.
    const valid = pick(["1px", "#fff", "calc(100% - 2rem)", "repeat(2, 1fr)", "150ms", "red"]);
    const at = Math.floor(rand() * (valid.length + 1));
    v = valid.slice(0, at) + pick(PAYLOADS) + valid.slice(at);
  }
  return v;
}

/** What may appear in an accepted value: the validator's own charset, nothing that can end the declaration. */
const SAFE_CHARS = /^[a-z0-9#%.,()+\-*/ _]+$/i;
const DANGER = /[;{}<>@\\!"'`:&$]|\/\*|\*\/|url\(|image\(|image-set\(|expression\(|attr\(|env\(/i;

function balanced(value: string): boolean {
  let depth = 0;
  for (const ch of value) {
    if (ch === "(") depth++;
    else if (ch === ")" && --depth < 0) return false;
  }
  return depth === 0;
}

const PROPERTY: Record<Grammar, string> = {
  length: "width",
  color: "color",
  percentage: "opacity",
  number: "line-height",
  time: "transition-duration",
  "image-safe": "background-image",
  "grid-template": "grid-template-columns",
  ident: "animation-name",
};

/** Places the value in a rule the way the engine does and checks it is still one rule with one declaration. */
function staysInside(value: string, grammar: Grammar): boolean {
  const css = `.x{${PROPERTY[grammar]}:${value.replace(/_/g, " ")}}.y{color:blue}`;
  const { code } = transform({
    filename: "fuzz.css",
    code: Buffer.from(css),
    errorRecovery: true,
    minify: true,
  });
  const out = code.toString();
  // Exactly the two rules we wrote (the declaration may be dropped as invalid, but nothing may be added).
  const rules = out.match(/\{/g)?.length ?? 0;
  const decls = out
    .slice(out.indexOf("{") + 1, out.indexOf("}"))
    .split(";")
    .filter(Boolean);
  return rules <= 2 && out.includes(".y{color:") && decls.length <= 1 && !/@/.test(out);
}

describe(`arbitrary-value validator fuzz (T089, ${CASES.toLocaleString("en")} cases)`, () => {
  it("never throws, stays fast, and accepts only values that cannot escape their declaration", () => {
    const rand = prng(0x5eed_0001);
    const accepted = new Map<string, Grammar>();
    let slowest = 0;
    for (let i = 0; i < CASES; i++) {
      const value = generate(rand);
      for (const grammar of GRAMMARS) {
        const start = performance.now();
        let result: ReturnType<typeof validateArbitrary>;
        try {
          result = validateArbitrary(value, grammar);
        } catch (error) {
          throw new Error(`case ${i} (${JSON.stringify(value)}, ${grammar}) threw: ${error}`);
        }
        slowest = Math.max(slowest, performance.now() - start);
        if (!result.ok) continue;
        const where = `case ${i}: ${JSON.stringify(value)} accepted as ${grammar}`;
        const trimmed = value.trim();
        if (!SAFE_CHARS.test(trimmed))
          throw new Error(`${where}: characters outside the allowed set`);
        if (DANGER.test(trimmed)) throw new Error(`${where}: contains a forbidden sequence`);
        if (!balanced(trimmed)) throw new Error(`${where}: unbalanced parentheses`);
        if (trimmed.length > 200) throw new Error(`${where}: longer than 200 characters`);
        if (accepted.size < 50_000 && !accepted.has(trimmed)) accepted.set(trimmed, grammar);
      }
    }
    // No input should take long: catastrophic backtracking would show up as a slow case.
    expect(slowest).toBeLessThan(50);
    expect(accepted.size).toBeGreaterThan(500);
    // Every distinct accepted value (up to 50k) parsed by a real CSS parser stays a single declaration.
    for (const [value, grammar] of accepted)
      expect(staysInside(value, grammar), `${JSON.stringify(value)} as ${grammar}`).toBe(true);
  }, 300_000);

  it("rejects every known payload, alone and embedded in a valid value", () => {
    for (const payload of PAYLOADS)
      for (const grammar of GRAMMARS)
        for (const value of [
          payload,
          `1px${payload}`,
          `calc(1px ${payload} 2px)`,
          `#fff${payload}`,
        ]) {
          const r = validateArbitrary(value, grammar);
          if (r.ok)
            expect(DANGER.test(value), `${JSON.stringify(value)} as ${grammar}`).toBe(false);
        }
  });
});
