import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, manifest, renderFixture } from "../harness/fixtures.ts";

// The general suite asserts the settled state under reduced motion; these tests cover motion itself.
const modal = manifest.components.find((c) => c.name === "modal")?.examples[0]?.html ?? "";
const transition = (page: Page) =>
  page.locator(".nb-modal").evaluate((el) => getComputedStyle(el).transitionProperty);

test("modal fades in when motion is allowed", async ({ page }) => {
  await renderFixture(page, { html: modal });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(await transition(page)).toContain("opacity");
});

test("modal does not animate under prefers-reduced-motion", async ({ page }) => {
  await renderFixture(page, { html: modal });
  expect(await transition(page)).not.toContain("opacity");
});

// 001 T076 (US5) in real browsers. Reduced motion removes motion (an opacity cross-fade at most), and nb-reveal
// keeps content visible wherever scroll-driven animations are unavailable or motion is reduced.

const ANIMATIONS = ["fade", "slide-up", "slide-down", "slide-start", "slide-end", "scale", "pop"];
const FADES = new Set(["none", "nb-fade"]);

const animated = ANIMATIONS.map(
  (a) => `<p class="nb-animate-${a}" data-anim="${a}">Animated ${a}</p>`,
).join("");

const animationName = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => getComputedStyle(el).animationName);

test("with reduced motion, animation classes cross-fade or stay still", async ({ page }) => {
  await renderFixture(page, { html: animated });
  for (const a of ANIMATIONS)
    expect(FADES, a).toContain(await animationName(page, `[data-anim="${a}"]`));
});

test("without a reduced-motion preference, animation classes run their keyframes", async ({
  page,
}) => {
  await renderFixture(page, { html: animated });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const a of ANIMATIONS)
    expect(await animationName(page, `[data-anim="${a}"]`), a).toBe(`nb-${a}`);
});

const tall = `<div style="block-size: 300vh"><p>Scroll down.</p></div>
  <section class="nb-reveal" id="reveal"><h2>Revealed section</h2><p>Content that must never stay hidden.</p></section>
  <div class="nb-reveal nb-reveal--slide" id="reveal-slide"><p>Sliding content</p></div>`;

const opacity = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => Number(getComputedStyle(el).opacity));

test("nb-reveal content is visible with reduced motion", async ({ page }) => {
  await renderFixture(page, { html: tall });
  expect(await opacity(page, "#reveal")).toBe(1);
  expect(await opacity(page, "#reveal-slide")).toBe(1);
});

test("nb-reveal content is visible without scroll-driven animations, and revealed on scroll with them", async ({
  page,
}) => {
  await renderFixture(page, { html: tall });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const supported = await page.evaluate(() => CSS.supports("animation-timeline: view()"));
  if (!supported) {
    expect(await opacity(page, "#reveal")).toBe(1);
    expect(await animationName(page, "#reveal")).toBe("none");
    return;
  }
  // Supported: the animation is attached and the content ends fully visible once scrolled into view.
  expect(await animationName(page, "#reveal")).not.toBe("none");
  await page.locator("#reveal-slide").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => opacity(page, "#reveal")).toBe(1);
  // The last element on the page still completes: the default range ends before it has fully entered the viewport.
  await expect.poll(() => opacity(page, "#reveal-slide")).toBe(1);
});

test("effects keep text accessible", async ({ page }) => {
  await renderFixture(page, {
    html: `<div class="nb-mesh" style="padding: 2rem">
      <div class="nb-glass nb-noise" style="padding: 1rem"><h2>Glass panel</h2><p>Readable text on glass.</p></div>
      <p class="nb-glow nb-elevation-3" style="padding: 1rem">Glowing card</p>
      ${[0, 1, 2, 3, 4, 5].map((n) => `<p class="nb-elevation-${n}">Elevation ${n}</p>`).join("")}
    </div>`,
  });
  await expectNoAxeViolations(page);
});

for (const theme of ["light", "dark"] as const)
  test(`glass, mesh, glow and noise render (${theme})`, async ({ page }) => {
    await renderFixture(page, {
      theme,
      html: `<div class="nb-mesh" style="padding: 2rem" data-shot>
        <div class="nb-glass nb-noise" style="padding: 1rem"><h2>Glass panel</h2><p>Readable text on glass.</p></div>
        <p class="nb-glow" style="padding: 1rem; margin-block-start: 1rem">Glowing card</p></div>`,
    });
    const styles = await page.locator(".nb-glass").evaluate((el) => {
      const s = getComputedStyle(el);
      const after = getComputedStyle(el, "::after");
      return { bg: s.backgroundColor, noise: after.backgroundImage, pe: after.pointerEvents };
    });
    expect(styles.bg).not.toBe("rgba(0, 0, 0, 0)");
    expect(styles.noise).toContain("url(");
    expect(styles.pe).toBe("none");
  });
