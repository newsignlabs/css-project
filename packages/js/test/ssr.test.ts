// @vitest-environment node
import { describe, expect, it } from "vitest";

// 001 T094 — SSR safety: importing @newbrush/js on a server (no window, no document) must not throw, and the
// behaviours become no-ops there.

describe("SSR import safety", () => {
  it("imports and runs without a DOM", async () => {
    expect(typeof document).toBe("undefined");
    const nb = await import("../src/index.ts");
    expect(() => nb.initAll()).not.toThrow();
    const handle = nb.toast({ title: "server" });
    expect(handle.element).toBeNull();
    expect(() => handle.dismiss()).not.toThrow();
    let ran = false;
    await nb.transition(() => {
      ran = true;
    });
    expect(ran).toBe(true);
  });
});
