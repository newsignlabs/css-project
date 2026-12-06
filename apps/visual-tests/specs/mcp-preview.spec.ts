import { buildPage, composeComponent, PREVIEW_HTML } from "@newbrush/mcp/lib";
import { expect, type Page, test } from "@playwright/test";

// specs/003 T036 (FR-013) — the MCP Apps preview View in a real browser, driven by a minimal host: the host frames the
// View with sandbox="allow-scripts", answers ui/initialize and sends tool results; the View renders them in a nested
// frame that has an empty sandbox.

declare global {
  interface Window {
    received: { method?: string; params?: unknown; id?: number }[];
    sendToView: (message: unknown) => void;
  }
}

async function host(page: Page) {
  await page.setContent(
    `<!DOCTYPE html><html><body><iframe id="view" sandbox="allow-scripts" style="width:900px;height:700px"></iframe></body></html>`,
  );
  await page.evaluate((view) => {
    const frame = document.getElementById("view") as HTMLIFrameElement;
    window.received = [];
    window.sendToView = (message) => frame.contentWindow?.postMessage(message, "*");
    window.addEventListener("message", (event) => {
      if (event.source !== frame.contentWindow) return;
      const message = event.data;
      window.received.push(message);
      if (message.method === "ui/initialize")
        window.sendToView({
          jsonrpc: "2.0",
          id: message.id,
          result: {
            protocolVersion: "2026-01-26",
            hostInfo: { name: "test-host", version: "0" },
            hostCapabilities: {},
            hostContext: { theme: "dark" },
          },
        });
    });
    frame.srcdoc = view;
  }, PREVIEW_HTML);
  await expect
    .poll(() => page.evaluate(() => window.received.map((m) => m.method)))
    .toContain("ui/notifications/initialized");
}

const toolResult = (structuredContent: unknown) => ({
  jsonrpc: "2.0",
  method: "ui/notifications/tool-result",
  params: { content: [{ type: "text", text: "ok" }], structuredContent },
});

test("renders a build_page result in an empty-sandbox frame", async ({ page }) => {
  await host(page);
  const result = buildPage({
    title: "Preview",
    sections: [{ type: "hero", props: { title: "Previewed by newBrush" } }],
  });
  await page.evaluate((m) => window.sendToView(m), toolResult(result));
  const inner = page.frameLocator("#view").locator("#page");
  await expect(inner).toHaveAttribute("sandbox", "");
  await expect(
    page.frameLocator("#view").frameLocator("#page").getByRole("heading", { level: 1 }),
  ).toHaveText("Previewed by newBrush");
  // The View follows the host's theme and reports its size.
  await expect
    .poll(() =>
      page.evaluate(() =>
        window.received.some((m) => m.method === "ui/notifications/size-changed"),
      ),
    )
    .toBe(true);
});

test("renders a compose_component fragment with its CSS, and shows tool errors", async ({
  page,
}) => {
  await host(page);
  const badge = composeComponent({ name: "badge", slots: { content: "Fresh" }, withCss: true });
  await page.evaluate((m) => window.sendToView(m), toolResult(badge));
  const badgeLocator = page.frameLocator("#view").frameLocator("#page").locator(".nb-badge");
  await expect(badgeLocator).toHaveText("Fresh");
  // The component CSS applies: a badge is not an inline-level plain span any more.
  expect(await badgeLocator.evaluate((el) => getComputedStyle(el).borderRadius)).not.toBe("0px");

  await page.evaluate((m) => window.sendToView(m), {
    jsonrpc: "2.0",
    method: "ui/notifications/tool-result",
    params: {
      isError: true,
      content: [{ type: "text", text: "NB_UNKNOWN_COMPONENT: no such component" }],
    },
  });
  await expect(page.frameLocator("#view").getByRole("status")).toHaveText(/NB_UNKNOWN_COMPONENT/);
  await expect(page.frameLocator("#view").locator("#page")).toBeHidden();
});
