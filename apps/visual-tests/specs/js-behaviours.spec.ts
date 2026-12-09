import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, manifest, renderFixture } from "../harness/fixtures.ts";

// 001 T094 — @newbrush/js in real browsers: the script-tag build enhances the real components, the keyboard models
// work with real focus and key handling, and the enhanced markup still passes axe (WCAG 2.2 AA).

const require = createRequire(import.meta.url);
const iife = readFileSync(require.resolve("@newbrush/js/iife"), "utf8");
const example = (name: string, i = 0) => {
  const html = manifest.components.find((c) => c.name === name)?.examples[i]?.html;
  if (!html) throw new Error(`no example ${i} for ${name}`);
  return html;
};

async function enhance(page: Page, html: string) {
  await renderFixture(page, { html });
  await page.addScriptTag({ content: iife });
  await page.waitForFunction(() => "newbrush" in window);
}

for (const name of [
  "tabs",
  "menu",
  "command",
  "tooltip",
  "toast",
  "modal",
  "drawer",
  "split-button",
]) {
  const component = manifest.components.find((c) => c.name === name);
  component?.examples.forEach((ex, i) => {
    test(`${name} · ${ex.title}: still accessible once enhanced`, async ({ page }) => {
      await enhance(page, example(name, i));
      await expectNoAxeViolations(page);
    });
  });
}

test("tabs: Tab reaches the selected tab, arrows select the next panel", async ({ page }) => {
  await enhance(page, example("tabs"));
  await page.keyboard.press("Tab");
  const tabs = page.getByRole("tab");
  await expect(tabs.nth(0)).toBeFocused();
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel").filter({ visible: true })).toHaveText(/Tokens/);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tabpanel").filter({ visible: true })).toBeFocused();
});

test("menu: opening focuses the first item, arrows move, Esc closes and focus returns", async ({
  page,
}) => {
  await enhance(page, example("menu"));
  const trigger = page.getByRole("button", { name: "Actions" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const items = page.getByRole("menuitem");
  await expect(items.first()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(items.nth(1)).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(items.last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("command palette: typing filters, arrows pick, Enter activates", async ({ page }) => {
  await enhance(page, example("command"));
  const input = page.getByRole("combobox");
  await input.fill("set");
  await expect(page.getByRole("option", { name: /Settings/ })).toBeVisible();
  await expect(page.getByRole("option", { name: /Dashboard/ })).toBeHidden();
  await input.fill("");
  await input.press("ArrowDown");
  await expect(page.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
  await input.press("Enter");
  await expect(page).toHaveURL(/#dashboard$/);
});

test("dialog: data-nb-open opens a modal and focus returns to the opener on close", async ({
  page,
}) => {
  await enhance(
    page,
    `<button class="nb-btn" data-nb-open="dlg">Edit profile</button>
<dialog class="nb-modal" id="dlg" aria-labelledby="dlg-t"><div class="nb-modal__body"><h2 id="dlg-t">Profile</h2>
<button class="nb-btn" data-nb-close>Close</button></div></dialog>`,
  );
  const opener = page.getByRole("button", { name: "Edit profile" });
  await opener.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(opener).toBeFocused();
});

test("toast(): queued toasts appear in order in a labelled region, and close", async ({ page }) => {
  await enhance(page, "<p>Page</p>");
  await page.evaluate(() => {
    const nb = (window as unknown as { newbrush: { toast: (o: object) => void } }).newbrush;
    for (const title of ["One", "Two", "Three", "Four"]) nb.toast({ title, duration: 0, max: 3 });
  });
  const region = page.getByRole("region", { name: "Notifications" });
  await expect(region.getByRole("status")).toHaveCount(3);
  await region.getByRole("status").first().getByRole("button", { name: "Dismiss" }).click();
  await expect(region.getByRole("status").locator(".nb-toast__title")).toHaveText([
    "Two",
    "Three",
    "Four",
  ]);
  await expectNoAxeViolations(page);
});

test("tooltip: Esc hides it while focus stays on the trigger", async ({ page }) => {
  await enhance(page, example("tooltip"));
  const trigger = page.locator(".nb-tooltip-wrap").first().locator("button, a, [tabindex]").first();
  await trigger.focus();
  const tip = page
    .locator(".nb-tooltip-wrap")
    .first()
    .getByRole("tooltip", { includeHidden: true });
  await expect(tip).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  await expect(trigger).toBeFocused();
});
