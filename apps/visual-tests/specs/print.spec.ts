import { expect, type Page, test } from "@playwright/test";
import { manifest, renderFixture } from "../harness/fixtures.ts";

// 001 T088 — print sweep. Every component example, printed (media: print) on an A4-width page (210 mm ≈ 794 CSS px),
// in light and dark themes and both directions:
// - nothing is position: fixed (it would repeat on every printed page or cover content);
// - the page does not overflow sideways (cut off on paper);
// - text prints dark on white paper, whatever the screen theme (browsers drop backgrounds when printing, so light
//   text would vanish).

const A4 = 794;

/** Relative luminance of an rgb()/rgba() computed color (0 black … 1 white). */
const luminance = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const m = getComputedStyle(el)
      .color.match(/[\d.]+/g)
      ?.map(Number) ?? [0, 0, 0];
    const [r, g, b] = m.slice(0, 3).map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  });

async function printProblems(page: Page): Promise<string[]> {
  return page.evaluate((a4) => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("main *")) {
      const s = getComputedStyle(el);
      if (s.position === "fixed" && s.display !== "none" && el.getClientRects().length)
        out.push(`position: fixed on ${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`);
    }
    const width = document.documentElement.scrollWidth;
    if (width > a4 + 1) out.push(`page is ${width}px wide (A4 is ${a4}px)`);
    return out;
  }, A4);
}

for (const c of manifest.components)
  c.examples.forEach((ex, i) => {
    test(`print · ${c.name}: ${ex.title}`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "one engine is enough for print layout");
      for (const dir of ["ltr", "rtl"] as const) {
        await renderFixture(page, { html: ex.html, width: A4, dir });
        await page.emulateMedia({ media: "print", reducedMotion: "reduce" });
        expect(await printProblems(page), `${dir}`).toEqual([]);
      }
      // Some examples open a dialog or popover; only the page text is checked for color.
      await renderFixture(page, { html: ex.html, width: A4, theme: "dark" });
      await page.emulateMedia({ media: "print", reducedMotion: "reduce" });
      expect(
        await luminance(page, "main"),
        `${c.name} ${i}: dark theme prints light text`,
      ).toBeLessThan(0.2);
    });
  });

test("print: the page itself prints dark text on white in every theme", async ({ page }) => {
  for (const theme of ["light", "dark"] as const) {
    await renderFixture(page, { html: "<p id='t'>Printed text</p>", theme, width: A4 });
    await page.emulateMedia({ media: "print" });
    expect(await luminance(page, "#t"), theme).toBeLessThan(0.2);
    const bg = await page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    );
    expect(bg, theme).toMatch(/rgb\(255, 255, 255\)|rgba\(0, 0, 0, 0\)/);
  }
});
