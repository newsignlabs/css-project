/**
 * Manifest diff (specs/001-core-framework T086): fails CI on unannounced breaking changes to the public API.
 *
 * The API surface (every public class, token, utility, variant, style, theme and layer) is extracted from
 * dist/manifest.json and committed as api-surface.json, so a pull request shows API changes in review and CI can
 * compare with the base branch's copy without building it.
 *
 *   tsx scripts/manifest-diff.ts --write            regenerate api-surface.json from dist/manifest.json
 *   tsx scripts/manifest-diff.ts --check            fail if api-surface.json is out of date
 *   tsx scripts/manifest-diff.ts --base <file>      diff <file> (the base branch's api-surface.json) against this one,
 *                                                   and fail on breaking changes no pending changeset announces
 *
 * Breaking: anything removed or renamed (a component, part, modifier, size, state, token, utility pattern, variant,
 * style or alias, theme or layer), a part that becomes required, a component's element changing, or the layer order
 * changing. Additions are fine. A breaking change is announced by a changeset (.changeset/*.md) that bumps the
 * affected package `major`, or `minor` while the package is still 0.x (semver: 0.x minors may break). In CI only the
 * changesets the pull request adds count (NB_CHANGESETS).
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

export interface ApiSurface {
  layers: string[];
  themes: string[];
  styles: Record<string, string[]>;
  variants: string[];
  utilities: Record<string, string[]>;
  tokens: string[];
  components: Record<
    string,
    {
      element: string;
      parts: Record<string, { className: string; required: boolean }>;
      modifiers: string[];
      sizes: string[];
      states: string[];
    }
  >;
}

/** The package a part of the surface is published in. */
export type PackageName = "newbrush" | "@newbrush/tokens";

export interface Change {
  kind: "breaking" | "addition";
  package: PackageName;
  what: string;
}

interface ManifestLike {
  layers: string[];
  themes: { name: string }[];
  styles: { name: string; aliases?: string[] }[];
  variants: { name: string }[];
  utilities: { name: string; patterns: string[] }[];
  tokens: { cssVar: string }[];
  components: {
    name: string;
    html?: { element?: string };
    anatomy: { part: string; className: string; required?: boolean }[];
    modifiers: { className: string }[];
    sizes: string[];
    states: string[];
  }[];
}

const sorted = <T>(xs: T[]) => [...xs].sort();

/** The public API surface of a manifest, with stable ordering so the committed file diffs cleanly. */
export function surfaceOf(m: ManifestLike): ApiSurface {
  return {
    layers: [...m.layers],
    themes: sorted(m.themes.map((t) => t.name)),
    styles: Object.fromEntries(
      sorted(m.styles.map((s) => s.name)).map((name) => [
        name,
        sorted(m.styles.find((s) => s.name === name)?.aliases ?? []),
      ]),
    ),
    variants: sorted(m.variants.map((v) => v.name)),
    utilities: Object.fromEntries(
      sorted(m.utilities.map((u) => u.name)).map((name) => [
        name,
        sorted(m.utilities.find((u) => u.name === name)?.patterns ?? []),
      ]),
    ),
    tokens: sorted(m.tokens.map((t) => t.cssVar)),
    components: Object.fromEntries(
      sorted(m.components.map((c) => c.name)).map((name) => {
        const c = m.components.find((x) => x.name === name) as ManifestLike["components"][number];
        return [
          name,
          {
            element: c.html?.element ?? "",
            parts: Object.fromEntries(
              c.anatomy.map((a) => [a.part, { className: a.className, required: !!a.required }]),
            ),
            modifiers: sorted(c.modifiers.map((x) => x.className)),
            sizes: sorted(c.sizes),
            states: sorted(c.states),
          },
        ];
      }),
    ),
  };
}

function compareSets(
  out: Change[],
  pkg: PackageName,
  label: string,
  base: string[],
  head: string[],
): void {
  const h = new Set(head);
  const b = new Set(base);
  for (const x of base)
    if (!h.has(x)) out.push({ kind: "breaking", package: pkg, what: `${label} removed: ${x}` });
  for (const x of head)
    if (!b.has(x)) out.push({ kind: "addition", package: pkg, what: `${label} added: ${x}` });
}

/** Every change from `base` to `head`, breaking ones first. */
export function diffSurfaces(base: ApiSurface, head: ApiSurface): Change[] {
  const out: Change[] = [];
  const css: PackageName = "newbrush";
  if (base.layers.join() !== head.layers.join()) {
    const removed = base.layers.filter((l) => !head.layers.includes(l));
    const kept = base.layers.filter((l) => head.layers.includes(l));
    const keptHead = head.layers.filter((l) => base.layers.includes(l));
    if (removed.length || kept.join() !== keptHead.join())
      out.push({
        kind: "breaking",
        package: css,
        what: `layer order changed: ${base.layers.join(", ")} → ${head.layers.join(", ")}`,
      });
    else
      out.push({ kind: "addition", package: css, what: `layers added: ${head.layers.join(", ")}` });
  }
  compareSets(out, css, "theme", base.themes, head.themes);
  compareSets(out, css, "variant", base.variants, head.variants);
  compareSets(out, "@newbrush/tokens", "token", base.tokens, head.tokens);
  compareSets(out, css, "style", Object.keys(base.styles), Object.keys(head.styles));
  for (const [name, aliases] of Object.entries(base.styles))
    if (head.styles[name])
      compareSets(out, css, `style ${name} alias`, aliases, head.styles[name] ?? []);
  compareSets(out, css, "utility", Object.keys(base.utilities), Object.keys(head.utilities));
  for (const [name, patterns] of Object.entries(base.utilities))
    if (head.utilities[name])
      compareSets(out, css, `utility ${name} class`, patterns, head.utilities[name] ?? []);
  compareSets(out, css, "component", Object.keys(base.components), Object.keys(head.components));
  for (const [name, b] of Object.entries(base.components)) {
    const h = head.components[name];
    if (!h) continue;
    if (b.element && h.element && b.element !== h.element)
      out.push({
        kind: "breaking",
        package: css,
        what: `${name}: element changed ${b.element} → ${h.element}`,
      });
    for (const [part, bp] of Object.entries(b.parts)) {
      const hp = h.parts[part];
      if (!hp) out.push({ kind: "breaking", package: css, what: `${name}: part removed: ${part}` });
      else {
        if (hp.className !== bp.className)
          out.push({
            kind: "breaking",
            package: css,
            what: `${name}: part ${part} renamed ${bp.className} → ${hp.className}`,
          });
        if (hp.required && !bp.required)
          out.push({
            kind: "breaking",
            package: css,
            what: `${name}: part ${part} became required`,
          });
      }
    }
    for (const [part, hp] of Object.entries(h.parts))
      if (!b.parts[part])
        out.push({
          kind: hp.required ? "breaking" : "addition",
          package: css,
          what: `${name}: ${hp.required ? "required " : ""}part added: ${part}`,
        });
    compareSets(out, css, `${name} modifier`, b.modifiers, h.modifiers);
    compareSets(out, css, `${name} size`, b.sizes, h.sizes);
    compareSets(out, css, `${name} state`, b.states, h.states);
  }
  return out.sort((x, y) => (x.kind === y.kind ? 0 : x.kind === "breaking" ? -1 : 1));
}

type Bump = "major" | "minor" | "patch";
const RANK: Record<Bump, number> = { patch: 0, minor: 1, major: 2 };

/** The highest pending bump per package, from changeset front matter (`"pkg": major`). */
export function pendingBumps(files: { name: string; text: string }[]): Map<string, Bump> {
  const bumps = new Map<string, Bump>();
  for (const { name, text } of files) {
    if (!name.endsWith(".md") || name === "README.md") continue;
    const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? "";
    for (const m of front.matchAll(/^\s*["']?([^"':\s]+)["']?\s*:\s*(major|minor|patch)\s*$/gm)) {
      const [, pkg = "", bump] = m;
      const prev = bumps.get(pkg);
      if (!prev || RANK[bump as Bump] > RANK[prev]) bumps.set(pkg, bump as Bump);
    }
  }
  return bumps;
}

/** Whether a pending bump announces a breaking change for a package at `version`. */
export function announces(bump: Bump | undefined, version: string): boolean {
  if (bump === "major") return true;
  return bump === "minor" && /^0\./.test(version);
}

/** Breaking changes left unannounced: these fail CI. */
export function unannounced(
  changes: Change[],
  bumps: Map<string, Bump>,
  versions: Record<PackageName, string>,
): Change[] {
  return changes.filter(
    (c) => c.kind === "breaking" && !announces(bumps.get(c.package), versions[c.package]),
  );
}

const pkgRoot = new URL("../", import.meta.url);
const here = (rel: string) => fileURLToPath(new URL(rel, pkgRoot));
const SURFACE = here("api-surface.json");
const serialize = (s: ApiSurface) => `${JSON.stringify(s, null, 2)}\n`;

function main(argv: string[]): number {
  const manifest = JSON.parse(readFileSync(here("dist/manifest.json"), "utf8")) as ManifestLike;
  const built = serialize(surfaceOf(manifest));
  if (argv.includes("--write")) {
    writeFileSync(SURFACE, built);
    console.log("api-surface.json updated");
    return 0;
  }
  if (argv.includes("--check")) {
    const committed = readFileSync(SURFACE, "utf8");
    if (committed !== built) {
      console.error(
        "api-surface.json is out of date with the build: run `pnpm --filter newbrush api:update` and commit it.",
      );
      return 1;
    }
    console.log("api-surface.json is up to date");
    return 0;
  }
  const baseAt = argv.indexOf("--base");
  if (baseAt >= 0) {
    const basePath = argv[baseAt + 1];
    if (!basePath) throw new Error("--base needs a file");
    const base = JSON.parse(readFileSync(basePath, "utf8")) as ApiSurface;
    const changes = diffSurfaces(base, surfaceOf(manifest));
    const dir = fileURLToPath(new URL("../../.changeset/", pkgRoot));
    // NB_CHANGESETS (newline-separated names, set by CI): only changesets this change adds can announce a break,
    // so changesets already pending on the base branch cannot cover a new removal by accident.
    const added = process.env.NB_CHANGESETS?.split(/\s+/).map((f) => f.split("/").pop() ?? "");
    const bumps = pendingBumps(
      readdirSync(dir)
        .filter((name) => !added || added.includes(name))
        .map((name) => ({ name, text: readFileSync(`${dir}${name}`, "utf8") })),
    );
    const version = (p: string) =>
      (JSON.parse(readFileSync(here(p), "utf8")) as { version: string }).version;
    const versions = {
      newbrush: version("package.json"),
      "@newbrush/tokens": version("../tokens/package.json"),
    } as Record<PackageName, string>;
    for (const c of changes)
      console.log(`${c.kind === "breaking" ? "BREAKING" : "added"}  [${c.package}] ${c.what}`);
    const bad = unannounced(changes, bumps, versions);
    if (bad.length) {
      console.error(
        `\n${bad.length} breaking change(s) without a changeset that announces them. Add a .changeset/*.md that bumps ` +
          "the package major (minor while it is 0.x) and describes the migration, or restore the removed API.",
      );
      return 1;
    }
    console.log(`\nAPI diff: ${changes.length} change(s), none unannounced.`);
    return 0;
  }
  console.error("usage: manifest-diff.ts --write | --check | --base <api-surface.json>");
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  process.exitCode = main(process.argv.slice(2));
